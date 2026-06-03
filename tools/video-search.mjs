#!/usr/bin/env node

import { spawnSync } from "node:child_process";

function usage() {
  console.error(`Usage:
  video-search.mjs youtube-search "QUERY" [limit]
  video-search.mjs youtube-info URL
  video-search.mjs youtube-subtitles URL
  video-search.mjs bilibili-search "QUERY" [limit]
  video-search.mjs bilibili-hot [limit]
  video-search.mjs bilibili-rank [partition]
  video-search.mjs bilibili-video BV_OR_URL
`);
}

function run(command, args) {
  const result = spawnSync(command, args, { encoding: "utf8", maxBuffer: 1024 * 1024 * 16 });
  if (result.status !== 0) {
    throw new Error((result.stderr || result.stdout || `${command} exited ${result.status}`).trim());
  }
  return result.stdout.trim();
}

function parseJsonLines(text, limit) {
  const items = [];
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    try {
      const item = JSON.parse(line);
      items.push({
        id: item.id,
        title: item.title,
        url: item.webpage_url || item.original_url,
        channel: item.channel || item.uploader,
        upload_date: item.upload_date,
        duration: item.duration,
        view_count: item.view_count,
        comment_count: item.comment_count,
      });
    } catch {
      items.push({ raw: line });
    }
    if (items.length >= limit) break;
  }
  return items;
}

const [command, query, limitRaw] = process.argv.slice(2);
const limit = Number.parseInt(limitRaw ?? "10", 10);

if (!command || (command !== "bilibili-hot" && !query) || Number.isNaN(limit) || limit <= 0) {
  usage();
  process.exit(2);
}

try {
  let body;
  if (command === "youtube-search") {
    const raw = run("yt-dlp", ["--dump-json", `ytsearch${limit}:${query}`]);
    body = { status: "ok", channel: "youtube", command, query, count: parseJsonLines(raw, limit).length, items: parseJsonLines(raw, limit), caveat: "YouTube extraction can be flaky or challenge-gated. Treat video metadata as trend/context until transcript/comments are checked." };
  } else if (command === "youtube-info") {
    const raw = run("yt-dlp", ["--dump-json", "--skip-download", query]);
    body = { status: "ok", channel: "youtube", command, item: JSON.parse(raw) };
  } else if (command === "youtube-subtitles") {
    const raw = run("yt-dlp", ["--list-subs", query]);
    body = { status: "ok", channel: "youtube", command, query, raw, caveat: "Use yt-dlp --write-sub/--write-auto-sub manually for full subtitle download when needed." };
  } else if (command === "bilibili-search") {
    body = { status: "ok", channel: "bilibili", command, query, raw: run("bili", ["search", query]) };
  } else if (command === "bilibili-hot") {
    body = { status: "ok", channel: "bilibili", command, raw: run("bili", ["hot"]) };
  } else if (command === "bilibili-rank") {
    body = { status: "ok", channel: "bilibili", command, partition: query, raw: run("bili", ["rank", query]) };
  } else if (command === "bilibili-video") {
    body = { status: "ok", channel: "bilibili", command, query, raw: run("bili", ["video", query]) };
  } else {
    usage();
    process.exit(2);
  }
  console.log(JSON.stringify(body, null, 2));
} catch (error) {
  console.log(JSON.stringify({
    status: "error",
    channel: "video",
    command,
    query,
    error: error instanceof Error ? error.message : String(error),
  }, null, 2));
  process.exit(1);
}
