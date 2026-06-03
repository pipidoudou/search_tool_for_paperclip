#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

function usage() {
  console.error(`Usage:
  mcp-platforms.mjs weibo-trends [limit]
  mcp-platforms.mjs weibo-search "QUERY" [limit]
  mcp-platforms.mjs weibo-comments ID [limit]
  mcp-platforms.mjs douyin-parse SHARE_LINK
  mcp-platforms.mjs linkedin-jobs "QUERY" [limit]
  mcp-platforms.mjs linkedin-company "COMPANY"

Requires mcporter and MCPORTER_CONFIG or PAPERCLIP_COMPANY_ROOT/tools/mcporter.json.
`);
}

function configPath() {
  if (process.env.MCPORTER_CONFIG) return process.env.MCPORTER_CONFIG;
  if (process.env.PAPERCLIP_COMPANY_ROOT) return `${process.env.PAPERCLIP_COMPANY_ROOT}/tools/mcporter.json`;
  return `${root}/templates/mcporter.example.json`;
}

function call(spec) {
  const config = configPath();
  const result = spawnSync("mcporter", ["--config", config, "call", spec], {
    encoding: "utf8",
    maxBuffer: 1024 * 1024 * 8,
  });
  if (result.status !== 0) {
    throw new Error((result.stderr || result.stdout || `mcporter exited ${result.status}`).trim());
  }
  return result.stdout.trim();
}

const [command, arg, limitRaw] = process.argv.slice(2);
const limit = Number.parseInt(limitRaw ?? "10", 10);

if (!command || Number.isNaN(limit) || limit <= 0) {
  usage();
  process.exit(2);
}

try {
  let spec;
  if (command === "weibo-trends") {
    spec = `weibo.get_trendings(limit: ${Number.parseInt(arg ?? "10", 10) || 10})`;
  } else if (command === "weibo-search" && arg) {
    spec = `weibo.search_content(keyword: ${JSON.stringify(arg)}, limit: ${limit})`;
  } else if (command === "weibo-comments" && arg) {
    spec = `weibo.get_comments(id: ${JSON.stringify(arg)}, limit: ${limit})`;
  } else if (command === "douyin-parse" && arg) {
    spec = `douyin.parse_douyin_video_info(share_link: ${JSON.stringify(arg)})`;
  } else if (command === "linkedin-jobs" && arg) {
    spec = `linkedin.search_jobs(query: ${JSON.stringify(arg)}, limit: ${limit})`;
  } else if (command === "linkedin-company" && arg) {
    spec = `linkedin.get_company_profile(company: ${JSON.stringify(arg)})`;
  } else {
    usage();
    process.exit(2);
  }

  console.log(JSON.stringify({
    status: "ok",
    channel: "mcp_platforms",
    command,
    config: configPath(),
    raw: call(spec),
    caveat: "MCP routes depend on local server installation and login/session state. Report unavailable routes explicitly.",
  }, null, 2));
} catch (error) {
  console.log(JSON.stringify({
    status: "error",
    channel: "mcp_platforms",
    command,
    input: arg,
    error: error instanceof Error ? error.message : String(error),
  }, null, 2));
  process.exit(1);
}
