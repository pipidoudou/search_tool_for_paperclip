#!/usr/bin/env node

import { spawnSync } from "node:child_process";

function usage() {
  console.error(`Usage:
  github-search.mjs repos "QUERY" [limit]
  github-search.mjs code "QUERY" [limit]
  github-search.mjs issues "QUERY" [limit]
  github-search.mjs repo OWNER/REPO
`);
}

function run(command, args) {
  const result = spawnSync(command, args, { encoding: "utf8", maxBuffer: 1024 * 1024 * 8 });
  if (result.status !== 0) {
    throw new Error((result.stderr || result.stdout || `${command} exited ${result.status}`).trim());
  }
  return result.stdout.trim();
}

const [command, query, limitRaw] = process.argv.slice(2);
const limit = Number.parseInt(limitRaw ?? "10", 10);

if (!command || !query || Number.isNaN(limit) || limit <= 0) {
  usage();
  process.exit(2);
}

try {
  let output;
  if (command === "repos") {
    output = run("gh", ["search", "repos", query, "--sort", "stars", "--limit", String(limit), "--json", "fullName,description,stargazersCount,forksCount,updatedAt,license,url"]);
  } else if (command === "code") {
    output = run("gh", ["search", "code", query, "--limit", String(limit), "--json", "repository,path,url"]);
  } else if (command === "issues") {
    output = run("gh", ["search", "issues", query, "--limit", String(limit), "--json", "repository,title,state,commentsCount,createdAt,updatedAt,url"]);
  } else if (command === "repo") {
    output = run("gh", ["repo", "view", query, "--json", "nameWithOwner,description,stargazerCount,forkCount,pushedAt,licenseInfo,isArchived,url"]);
  } else {
    usage();
    process.exit(2);
  }

  console.log(JSON.stringify({
    status: "ok",
    channel: "github",
    command,
    query,
    items: JSON.parse(output || "[]"),
    caveat: "GitHub activity and open-source availability do not prove commercial demand. Verify license, maintenance, fit, and issues before reuse.",
  }, null, 2));
} catch (error) {
  console.log(JSON.stringify({
    status: "error",
    channel: "github",
    command,
    query,
    error: error instanceof Error ? error.message : String(error),
  }, null, 2));
  process.exit(1);
}
