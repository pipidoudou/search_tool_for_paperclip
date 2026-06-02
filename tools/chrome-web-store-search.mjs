#!/usr/bin/env node

function usage() {
  console.error(`Usage:
  chrome-web-store-search.mjs search "QUERY" [count]
  chrome-web-store-search.mjs detail EXTENSION_ID
  chrome-web-store-search.mjs reviews EXTENSION_ID [count]

Current scope: search and detail/rating/user-count extraction from chromewebstore.google.com HTML.
Reviews are extracted from the public reviews page HTML when Google exposes them in the response.
Issues are not exposed by Chrome Web Store; use official support URLs, GitHub Issues, or Exa fallback.
`);
}

function decodeHtml(value) {
  return String(value ?? "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

async function fetchHtml(url) {
  const response = await fetch(url, {
    headers: {
      "accept": "text/html,application/xhtml+xml",
      "accept-language": "en-US,en;q=0.9",
      "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/125 Safari/537.36",
    },
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${text.slice(0, 200)}`);
  }
  return text;
}

function metaContent(html, key) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`<meta[^>]+(?:name|property)=["']${escaped}["'][^>]+content=["']([^"']*)["']`, "i");
  return decodeHtml(html.match(pattern)?.[1] ?? null);
}

function titleFromPath(slug) {
  return slug
    .split("-")
    .filter(Boolean)
    .map((part) => part.slice(0, 1).toUpperCase() + part.slice(1))
    .join(" ");
}

function parseSearchResults(html, limit) {
  const seen = new Set();
  const results = [];
  const pattern = /\/detail\/([^/"\\<>]+)\/([a-p]{32})/g;
  let match;
  while ((match = pattern.exec(html)) && results.length < limit) {
    const slug = match[1];
    const id = match[2];
    if (seen.has(id)) continue;
    seen.add(id);
    results.push({
      id,
      slug,
      name_guess: titleFromPath(slug),
      url: `https://chromewebstore.google.com/detail/${slug}/${id}`,
    });
  }
  return results;
}

function parseDetail(html, id, url) {
  const title = metaContent(html, "og:title")?.replace(/\s+-\s+Chrome Web Store$/i, "") ?? null;
  const description = metaContent(html, "og:description") ?? metaContent(html, "description");
  const canonical = metaContent(html, "og:url") ?? url;

  const users = [...html.matchAll(/([0-9][0-9,]*(?:\+)? users)/gi)].map((m) => m[1])[0] ?? null;
  const ratingText = [...html.matchAll(/([0-5](?:\.\d+)?) out of 5 stars/gi)].map((m) => m[1])[0] ?? null;
  const ratingCount = [...html.matchAll(/([0-9][0-9,.]*[KkMm]?) ratings/gi)].map((m) => m[1])[0] ?? null;

  return {
    id,
    name: title,
    description,
    url: canonical,
    users,
    rating: ratingText ? Number(ratingText) : null,
    rating_count_text: ratingCount,
  };
}

function stripTags(value) {
  return decodeHtml(String(value ?? "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

function parseReviews(html, limit) {
  const seen = new Set();
  const reviews = [];
  const paragraphPattern = /<p[^>]+class=["'][^"']*\bfzDEpf\b[^"']*["'][^>]*>([\s\S]*?)<\/p>/g;
  let match;
  while ((match = paragraphPattern.exec(html)) && reviews.length < limit) {
    const text = stripTags(match[1]);
    if (!text || text.length < 20 || seen.has(text)) continue;
    seen.add(text);
    reviews.push({ text });
  }

  return reviews;
}

async function main() {
  const [command, arg, countRaw] = process.argv.slice(2);
  const count = Number.parseInt(countRaw ?? "10", 10);
  if (!command || !arg || Number.isNaN(count) || count <= 0) {
    usage();
    process.exit(2);
  }

  try {
    if (command === "search") {
      const url = `https://chromewebstore.google.com/search/${encodeURIComponent(arg)}`;
      const html = await fetchHtml(url);
      const items = parseSearchResults(html, count);
      console.log(JSON.stringify({
        status: "ok",
        channel: "chrome_web_store",
        command,
        query: arg,
        url,
        count: items.length,
        items,
        caveat: "Search result names are inferred from URL slugs; run detail for rating/users/description.",
      }, null, 2));
      return;
    }

    if (command === "detail") {
      const id = arg;
      const url = `https://chromewebstore.google.com/detail/${id}`;
      const html = await fetchHtml(url);
      console.log(JSON.stringify({
        status: "ok",
        channel: "chrome_web_store",
        command,
        id,
        item: parseDetail(html, id, url),
        caveat: "Reviews/issues are not extracted by this helper yet.",
      }, null, 2));
      return;
    }

    if (command === "reviews") {
      const id = arg;
      const url = `https://chromewebstore.google.com/detail/${id}/reviews`;
      const html = await fetchHtml(url);
      const reviews = parseReviews(html, count);
      console.log(JSON.stringify({
        status: "ok",
        channel: "chrome_web_store",
        command,
        id,
        url,
        count: reviews.length,
        items: reviews,
        caveat: "Chrome Web Store has no stable public reviews API. This extracts snippets present in the public HTML only; pagination, low-star filtering, and issue/support threads are not guaranteed.",
      }, null, 2));
      return;
    }

    usage();
    process.exit(2);
  } catch (error) {
    console.log(JSON.stringify({
      status: "error",
      channel: "chrome_web_store",
      command,
      input: arg,
      error: error instanceof Error ? error.message : String(error),
    }, null, 2));
    process.exit(1);
  }
}

main();
