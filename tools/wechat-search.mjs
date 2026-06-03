#!/usr/bin/env node

function usage() {
  console.error(`Usage:
  wechat-search.mjs sogou "QUERY" [limit]
  wechat-search.mjs weread-url "QUERY"
`);
}

function decodeHtml(value) {
  return String(value ?? "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");
}

function stripTags(value) {
  return decodeHtml(String(value ?? "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

async function fetchHtml(url) {
  const response = await fetch(url, {
    headers: {
      "accept": "text/html,application/xhtml+xml",
      "accept-language": "zh-CN,zh;q=0.9,en;q=0.8",
      "user-agent": "Mozilla/5.0 search-tool-for-paperclip",
    },
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${text.slice(0, 300)}`);
  return text;
}

function parseSogou(html, limit) {
  const items = [];
  const blocks = html.split(/<div[^>]+class=["'][^"']*txt-box[^"']*["'][^>]*>/i).slice(1);
  for (const block of blocks) {
    const titleMatch = block.match(/<h3[^>]*>[\s\S]*?<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i);
    if (!titleMatch) continue;
    const sourceMatch = block.match(/<a[^>]+class=["'][^"']*account[^"']*["'][^>]*>([\s\S]*?)<\/a>/i);
    const dateMatch = block.match(/timeConvert\('([^']+)'\)/i);
    items.push({
      title: stripTags(titleMatch[2]),
      url: decodeHtml(titleMatch[1]),
      account: sourceMatch ? stripTags(sourceMatch[1]) : null,
      published_raw: dateMatch?.[1] ?? null,
      snippet: stripTags(block).slice(0, 500),
    });
    if (items.length >= limit) break;
  }
  return items;
}

const [command, query, limitRaw] = process.argv.slice(2);
const limit = Number.parseInt(limitRaw ?? "10", 10);

if (!command || !query || Number.isNaN(limit) || limit <= 0) {
  usage();
  process.exit(2);
}

try {
  if (command === "sogou") {
    const url = `https://weixin.sogou.com/weixin?type=2&query=${encodeURIComponent(query)}`;
    const html = await fetchHtml(url);
    const items = parseSogou(html, limit);
    console.log(JSON.stringify({
      status: "ok",
      channel: "wechat_public_account",
      command,
      query,
      url,
      count: items.length,
      items,
      caveat: "Sogou WeChat is an unattended fallback. It may be stale, blocked, or return repost-like results. For latest/original WeChat articles, use the WeRead route with human-authorized browser login.",
    }, null, 2));
    process.exit(0);
  }

  if (command === "weread-url") {
    const url = `https://search.weixin.qq.com/cgi-bin/newsearchweb/userclientjump?path=page/search/weread&query=${encodeURIComponent(query)}&platform=pc`;
    console.log(JSON.stringify({
      status: "ok",
      channel: "wechat_public_account",
      command,
      query,
      url,
      instructions: [
        "Open this URL with agent-browser or a human-authorized browser session.",
        "Extract direct mp.weixin.qq.com article URLs from clicked results.",
        "Use Sogou only as unattended fallback and label freshness limitations.",
      ],
    }, null, 2));
    process.exit(0);
  }

  usage();
  process.exit(2);
} catch (error) {
  console.log(JSON.stringify({
    status: "error",
    channel: "wechat_public_account",
    command,
    query,
    error: error instanceof Error ? error.message : String(error),
  }, null, 2));
  process.exit(1);
}
