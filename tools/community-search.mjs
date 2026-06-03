#!/usr/bin/env node

import { spawnSync } from "node:child_process";

function usage() {
  console.error(`Usage:
  community-search.mjs hn-search "QUERY" [limit]
  community-search.mjs hn-ask "QUERY" [limit]
  community-search.mjs hn-show "QUERY" [limit]
  community-search.mjs hn-item ITEM_ID
  community-search.mjs reddit-search "QUERY" [limit]
  community-search.mjs reddit-read POST_ID
  community-search.mjs twitter-search "QUERY" [limit]
  community-search.mjs twitter-user USERNAME [limit]
  community-search.mjs xhs-search "QUERY" [limit]
  community-search.mjs xhs-read NOTE_ID_OR_URL
  community-search.mjs xhs-comments NOTE_ID_OR_URL [limit]
  community-search.mjs xhs-hot [category]
`);
}

function run(command, args) {
  const result = spawnSync(command, args, { encoding: "utf8", maxBuffer: 1024 * 1024 * 8 });
  if (result.status !== 0) {
    throw new Error((result.stderr || result.stdout || `${command} exited ${result.status}`).trim());
  }
  return result.stdout.trim();
}

async function fetchJson(url) {
  const response = await fetch(url, { headers: { "user-agent": "search-tool-for-paperclip" } });
  const text = await response.text();
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${text.slice(0, 300)}`);
  return JSON.parse(text);
}

function normalizeHnHit(hit) {
  return {
    objectID: hit.objectID,
    title: hit.title || hit.story_title,
    url: hit.url || hit.story_url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
    hn_url: `https://news.ycombinator.com/item?id=${hit.objectID}`,
    author: hit.author,
    points: hit.points,
    num_comments: hit.num_comments,
    created_at: hit.created_at,
    tags: hit._tags,
  };
}

const [command, query, limitRaw] = process.argv.slice(2);
const limit = Number.parseInt(limitRaw ?? "10", 10);

if (!command || (command !== "xhs-hot" && !query) || Number.isNaN(limit) || limit <= 0) {
  usage();
  process.exit(2);
}

try {
  let body;
  if (command === "hn-search" || command === "hn-ask" || command === "hn-show") {
    const tag = command === "hn-ask" ? "ask_hn" : command === "hn-show" ? "show_hn" : "story";
    const data = await fetchJson(`https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=${tag}&hitsPerPage=${limit}`);
    body = { status: "ok", channel: "hacker_news", command, query, count: data.hits.length, items: data.hits.map(normalizeHnHit) };
  } else if (command === "hn-item") {
    const data = await fetchJson(`https://hn.algolia.com/api/v1/items/${encodeURIComponent(query)}`);
    body = { status: "ok", channel: "hacker_news", command, item: data };
  } else if (command === "reddit-search") {
    body = { status: "ok", channel: "reddit", command, query, raw: run("rdt", ["search", query, "--limit", String(limit)]), caveat: "Requires rdt CLI. Use reddit-read on selected posts for comments and context." };
  } else if (command === "reddit-read") {
    body = { status: "ok", channel: "reddit", command, query, raw: run("rdt", ["read", query]) };
  } else if (command === "twitter-search") {
    body = { status: "ok", channel: "twitter_x", command, query, raw: run("twitter", ["--compact", "search", query, "-n", String(limit), "--json"]), caveat: "Requires authenticated Twitter/X CLI session if public search is unavailable." };
  } else if (command === "twitter-user") {
    body = { status: "ok", channel: "twitter_x", command, query, raw: run("twitter", ["--compact", "user-posts", query, "-n", String(limit), "--json"]) };
  } else if (command === "xhs-search") {
    body = { status: "ok", channel: "xiaohongshu", command, query, raw: run("xhs", ["search", query]), caveat: "Read-only route. Do not post/like/comment/follow without explicit approval." };
  } else if (command === "xhs-read") {
    body = { status: "ok", channel: "xiaohongshu", command, query, raw: run("xhs", ["read", query]) };
  } else if (command === "xhs-comments") {
    body = { status: "ok", channel: "xiaohongshu", command, query, raw: run("xhs", ["comments", query]) };
  } else if (command === "xhs-hot") {
    const args = query ? ["hot", query] : ["hot"];
    body = { status: "ok", channel: "xiaohongshu", command, category: query ?? null, raw: run("xhs", args) };
  } else {
    usage();
    process.exit(2);
  }

  console.log(JSON.stringify(body, null, 2));
} catch (error) {
  console.log(JSON.stringify({
    status: "error",
    channel: "community",
    command,
    query,
    error: error instanceof Error ? error.message : String(error),
  }, null, 2));
  process.exit(1);
}
