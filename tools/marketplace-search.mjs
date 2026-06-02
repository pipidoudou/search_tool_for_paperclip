#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const companyRoot = process.env.PAPERCLIP_COMPANY_ROOT
  || resolve(__dirname, "..");
const RAW_LIMIT = Number.parseInt(process.env.OPC_SEARCH_RAW_LIMIT ?? "12000", 10);

function usage() {
  console.error(`Usage:
  marketplace-search.mjs wordpress-search "QUERY" [count]
  marketplace-search.mjs wordpress-plugin SLUG
  marketplace-search.mjs wordpress-reviews SLUG [count]
  marketplace-search.mjs vscode-search "QUERY" [count]
  marketplace-search.mjs vscode-extension PUBLISHER.EXTENSION
  marketplace-search.mjs shopify-search "QUERY" [count]
  marketplace-search.mjs shopify-app "APP_SLUG_OR_URL"
  marketplace-search.mjs figma-search "QUERY" [count]

Notes:
  WordPress and VS Code use public structured APIs.
  Shopify and Figma have no stable public search API here, so they use company Exa constrained search.
`);
}

function decodeHtml(value) {
  return String(value ?? "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, " ")
    .replace(/&nbsp;/g, " ");
}

function stripTags(value) {
  return decodeHtml(String(value ?? "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

async function fetchJson(url, init = {}) {
  const response = await fetch(url, {
    ...init,
    headers: {
      "accept": "application/json",
      "user-agent": "Mozilla/5.0 near-zero-opc-market-research",
      ...(init.headers ?? {}),
    },
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${text.slice(0, 300)}`);
  return JSON.parse(text);
}

async function fetchText(url) {
  const response = await fetch(url, {
    headers: {
      "accept": "text/html,application/xhtml+xml",
      "accept-language": "en-US,en;q=0.9",
      "user-agent": "Mozilla/5.0 near-zero-opc-market-research",
    },
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${text.slice(0, 300)}`);
  return text;
}

function exaSearch(route, query, count, sourceQuery, caveat) {
  const config = process.env.MCPORTER_CONFIG || `${companyRoot}/tools/mcporter.json`;
  const call = `exa.web_search_exa(query: ${JSON.stringify(sourceQuery)}, numResults: ${count})`;
  const result = spawnSync("mcporter", ["--config", config, "call", call], {
    encoding: "utf8",
    maxBuffer: 1024 * 1024 * 8,
  });
  if (result.status !== 0) {
    throw new Error((result.stderr || result.stdout || `mcporter exited ${result.status}`).trim());
  }
  return {
    status: "ok",
    channel: route,
    query,
    source_query: sourceQuery,
    raw: result.stdout.trim().slice(0, RAW_LIMIT),
    raw_truncated: result.stdout.trim().length > RAW_LIMIT,
    caveat,
  };
}

async function wordpressSearch(query, count) {
  const params = new URLSearchParams();
  params.set("action", "query_plugins");
  params.set("request[search]", query);
  params.set("request[per_page]", String(count));
  const data = await fetchJson(`https://api.wordpress.org/plugins/info/1.2/?${params}`);
  const items = (data.plugins ?? []).slice(0, count).map((plugin) => ({
    slug: plugin.slug,
    name: stripTags(plugin.name),
    url: `https://wordpress.org/plugins/${plugin.slug}/`,
    rating: plugin.rating ? Number(plugin.rating) / 20 : null,
    ratings: plugin.num_ratings ?? null,
    active_installs: plugin.active_installs ?? null,
    last_updated: plugin.last_updated ?? null,
    tested: plugin.tested ?? null,
    short_description: stripTags(plugin.short_description),
  }));
  return { status: "ok", channel: "wordpress_plugin", command: "wordpress-search", query, count: items.length, items };
}

async function wordpressPlugin(slug) {
  const params = new URLSearchParams();
  params.set("action", "plugin_information");
  params.set("request[slug]", slug);
  const plugin = await fetchJson(`https://api.wordpress.org/plugins/info/1.2/?${params}`);
  return {
    status: "ok",
    channel: "wordpress_plugin",
    command: "wordpress-plugin",
    slug,
    item: {
      slug: plugin.slug,
      name: stripTags(plugin.name),
      url: `https://wordpress.org/plugins/${plugin.slug}/`,
      version: plugin.version ?? null,
      author: stripTags(plugin.author),
      rating: plugin.rating ? Number(plugin.rating) / 20 : null,
      ratings: plugin.num_ratings ?? null,
      ratings_breakdown: plugin.ratings ?? null,
      active_installs: plugin.active_installs ?? null,
      downloaded: plugin.downloaded ?? null,
      last_updated: plugin.last_updated ?? null,
      added: plugin.added ?? null,
      tested: plugin.tested ?? null,
      requires: plugin.requires ?? null,
      requires_php: plugin.requires_php ?? null,
      support_threads: plugin.support_threads ?? null,
      support_threads_resolved: plugin.support_threads_resolved ?? null,
      description: stripTags(plugin.short_description || plugin.sections?.description).slice(0, 1200),
    },
  };
}

async function wordpressReviews(slug, count) {
  const url = `https://wordpress.org/support/plugin/${encodeURIComponent(slug)}/reviews/`;
  const html = await fetchText(url);
  const items = [];
  const seen = new Set();
  const blockPattern = /<ul[^>]+id=["']bbp-topic-[^"']+["'][^>]*>([\s\S]*?)<\/ul>/g;
  let match;
  while ((match = blockPattern.exec(html)) && items.length < count) {
    const block = match[1];
    const title = stripTags(block.match(/<a[^>]+class=["'][^"']*bbp-topic-permalink[^"']*["'][^>]*>([\s\S]*?)<\/a>/)?.[1]);
    const href = decodeHtml(block.match(/<a[^>]+class=["'][^"']*bbp-topic-permalink[^"']*["'][^>]+href=["']([^"']+)["']/)?.[1]);
    const rating = block.match(/title=["']([1-5]) out of 5 stars["']/)?.[1] ?? null;
    const author = stripTags(block.match(/<span[^>]+class=["'][^"']*bbp-author-name[^"']*["'][^>]*>([\s\S]*?)<\/span>/)?.[1]);
    const freshness = stripTags(block.match(/<li[^>]+class=["'][^"']*bbp-topic-freshness[^"']*["'][^>]*>([\s\S]*?)<\/li>/)?.[1]);
    const text = stripTags(block).slice(0, 800);
    const key = href || title || text;
    if (!key || seen.has(key)) continue;
    seen.add(key);
    items.push({ title: title || null, url: href || null, rating: rating ? Number(rating) : null, author: author || null, freshness: freshness || null, text });
  }
  return {
    status: "ok",
    channel: "wordpress_plugin",
    command: "wordpress-reviews",
    slug,
    url,
    count: items.length,
    items,
    caveat: "WordPress reviews are public support-forum pages; star filters and pagination are not guaranteed by this helper.",
  };
}

function vscodeFlags() {
  return 0x1 | 0x2 | 0x4 | 0x10 | 0x20 | 0x80 | 0x100 | 0x200;
}

async function vscodeQuery(criteria, count) {
  const body = {
    filters: [{ criteria, pageNumber: 1, pageSize: count, sortBy: 0, sortOrder: 0 }],
    assetTypes: [],
    flags: vscodeFlags(),
  };
  return fetchJson("https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "accept": "application/json;api-version=7.2-preview.1",
    },
    body: JSON.stringify(body),
  });
}

function mapVscodeExtension(ext) {
  const stats = Object.fromEntries((ext.statistics ?? []).map((item) => [item.statisticName, item.value]));
  const latest = ext.versions?.[0] ?? {};
  return {
    id: ext.extensionId,
    extension: `${ext.publisher?.publisherName}.${ext.extensionName}`,
    name: ext.displayName,
    publisher: ext.publisher?.displayName ?? ext.publisher?.publisherName ?? null,
    url: `https://marketplace.visualstudio.com/items?itemName=${ext.publisher?.publisherName}.${ext.extensionName}`,
    short_description: ext.shortDescription ?? null,
    install: stats.install ?? null,
    averagerating: stats.averagerating ?? null,
    ratingcount: stats.ratingcount ?? null,
    trendingdaily: stats.trendingdaily ?? null,
    last_updated: latest.lastUpdated ?? null,
    version: latest.version ?? null,
  };
}

async function vscodeSearch(query, count) {
  const data = await vscodeQuery([{ filterType: 10, value: query }], count);
  const extensions = data.results?.[0]?.extensions ?? [];
  return { status: "ok", channel: "vscode_marketplace", command: "vscode-search", query, count: extensions.length, items: extensions.map(mapVscodeExtension) };
}

async function vscodeExtension(itemName) {
  const data = await vscodeQuery([{ filterType: 7, value: itemName }], 1);
  const ext = data.results?.[0]?.extensions?.[0];
  if (!ext) throw new Error(`Extension not found: ${itemName}`);
  return { status: "ok", channel: "vscode_marketplace", command: "vscode-extension", item: mapVscodeExtension(ext) };
}

async function shopifyApp(input) {
  const slug = input.startsWith("http") ? input.split("/").filter(Boolean).pop() : input;
  const url = `https://apps.shopify.com/${slug}`;
  const html = await fetchText(url);
  const title = stripTags(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1])?.replace(/\s*\|\s*Shopify App Store.*$/i, "");
  const description = stripTags(html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i)?.[1]);
  const rating = stripTags(html.match(/([0-5](?:\.\d+)?)\s+out of 5 stars/i)?.[1]);
  const reviewCount = stripTags(html.match(/([0-9][0-9,]*)\s+reviews?/i)?.[1]);
  const pricing = stripTags(html.match(/(?:Free plan available|Free to install|From \$[0-9][^<]{0,80}|Free trial available)/i)?.[0]);
  return {
    status: "ok",
    channel: "shopify_app_store",
    command: "shopify-app",
    item: {
      slug,
      name: title || null,
      url,
      description: description || null,
      rating: rating ? Number(rating) : null,
      review_count_text: reviewCount || null,
      pricing_signal: pricing || null,
    },
    caveat: "Shopify page HTML varies. For broad discovery use shopify-search, then verify selected apps manually with shopify-app and pricing pages.",
  };
}

async function main() {
  const [command, arg, countRaw] = process.argv.slice(2);
  const count = Number.parseInt(countRaw ?? "10", 10);
  if (!command || !arg || Number.isNaN(count) || count <= 0) {
    usage();
    process.exit(2);
  }

  try {
    let output;
    if (command === "wordpress-search") output = await wordpressSearch(arg, count);
    else if (command === "wordpress-plugin") output = await wordpressPlugin(arg);
    else if (command === "wordpress-reviews") output = await wordpressReviews(arg, count);
    else if (command === "vscode-search") output = await vscodeSearch(arg, count);
    else if (command === "vscode-extension") output = await vscodeExtension(arg);
    else if (command === "shopify-app") output = await shopifyApp(arg);
    else if (command === "shopify-search") {
      output = exaSearch("shopify_app_store", arg, count, `site:apps.shopify.com ${arg} Shopify App Store reviews pricing`, "Shopify has no stable public search API in this environment; results are Exa-constrained and must be verified with shopify-app and official pricing pages.");
    } else if (command === "figma-search") {
      output = exaSearch("figma_plugin_community", arg, count, `site:figma.com/community/plugin ${arg} reviews comments pricing`, "Figma Community public search is JS-heavy; results are Exa-constrained and should be treated as discovery leads, not complete marketplace metrics.");
    } else {
      usage();
      process.exit(2);
    }
    console.log(JSON.stringify(output, null, 2));
  } catch (error) {
    console.log(JSON.stringify({
      status: "error",
      channel: "marketplace_search",
      command,
      input: arg,
      error: error instanceof Error ? error.message : String(error),
    }, null, 2));
    process.exit(1);
  }
}

main();
