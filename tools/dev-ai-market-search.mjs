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
  dev-ai-market-search.mjs npm-search "QUERY" [count]
  dev-ai-market-search.mjs npm-package PACKAGE_NAME
  dev-ai-market-search.mjs pypi-search "QUERY" [count]
  dev-ai-market-search.mjs pypi-package PACKAGE_NAME
  dev-ai-market-search.mjs huggingface-models "QUERY" [count]
  dev-ai-market-search.mjs huggingface-spaces "QUERY" [count]
  dev-ai-market-search.mjs openrouter-models "QUERY" [count]
  dev-ai-market-search.mjs replicate-search "QUERY" [count]

Notes:
  NPM, PyPI package detail, Hugging Face, and OpenRouter use public APIs.
  PyPI search uses company Exa constrained search because PyPI search currently returns a browser challenge here.
`);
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

function exaSearch(channel, command, query, count, sourceQuery, caveat) {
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
    channel,
    command,
    query,
    source_query: sourceQuery,
    raw: result.stdout.trim().slice(0, RAW_LIMIT),
    raw_truncated: result.stdout.trim().length > RAW_LIMIT,
    caveat,
  };
}

async function npmSearch(query, count) {
  const data = await fetchJson(`https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(query)}&size=${count}`);
  const items = (data.objects ?? []).map((entry) => ({
    name: entry.package?.name,
    version: entry.package?.version,
    description: entry.package?.description ?? null,
    url: entry.package?.links?.npm ?? `https://www.npmjs.com/package/${entry.package?.name}`,
    repository: entry.package?.links?.repository ?? null,
    homepage: entry.package?.links?.homepage ?? null,
    date: entry.package?.date ?? null,
    score_final: entry.score?.final ?? null,
    score_detail: entry.score?.detail ?? null,
  }));
  return { status: "ok", channel: "npm_registry", command: "npm-search", query, count: items.length, items };
}

async function npmPackage(name) {
  const data = await fetchJson(`https://registry.npmjs.org/${encodeURIComponent(name)}`);
  const latestVersion = data["dist-tags"]?.latest;
  const latest = latestVersion ? data.versions?.[latestVersion] : null;
  const downloads = await fetchJson(`https://api.npmjs.org/downloads/point/last-month/${encodeURIComponent(name)}`).catch(() => null);
  return {
    status: "ok",
    channel: "npm_registry",
    command: "npm-package",
    item: {
      name: data.name,
      latest_version: latestVersion ?? null,
      description: latest?.description ?? data.description ?? null,
      license: latest?.license ?? null,
      homepage: latest?.homepage ?? data.homepage ?? null,
      repository: latest?.repository?.url ?? data.repository?.url ?? null,
      npm_url: `https://www.npmjs.com/package/${data.name}`,
      modified: data.time?.modified ?? null,
      created: data.time?.created ?? null,
      last_month_downloads: downloads?.downloads ?? null,
    },
  };
}

async function pypiPackage(name) {
  const data = await fetchJson(`https://pypi.org/pypi/${encodeURIComponent(name)}/json`);
  const info = data.info ?? {};
  const releases = Object.keys(data.releases ?? {});
  return {
    status: "ok",
    channel: "pypi",
    command: "pypi-package",
    item: {
      name: info.name,
      version: info.version,
      summary: info.summary ?? null,
      url: `https://pypi.org/project/${info.name}/`,
      project_url: info.project_url ?? null,
      home_page: info.home_page ?? null,
      source_url: info.project_urls?.Source ?? info.project_urls?.Code ?? null,
      bug_tracker: info.project_urls?.["Bug Tracker"] ?? info.project_urls?.Issues ?? null,
      license: info.license ?? null,
      requires_python: info.requires_python ?? null,
      release_count: releases.length,
      latest_upload_time: data.urls?.[0]?.upload_time_iso_8601 ?? null,
    },
  };
}

async function huggingface(kind, query, count) {
  const endpoint = kind === "spaces" ? "spaces" : "models";
  const data = await fetchJson(`https://huggingface.co/api/${endpoint}?search=${encodeURIComponent(query)}&limit=${count}&full=false`);
  const items = data.map((item) => ({
    id: item.id,
    url: `https://huggingface.co/${kind === "spaces" ? "spaces/" : ""}${item.id}`,
    author: item.author ?? null,
    likes: item.likes ?? null,
    downloads: item.downloads ?? null,
    trending_score: item.trendingScore ?? null,
    last_modified: item.lastModified ?? item.updatedAt ?? null,
    tags: item.tags ?? [],
  }));
  return { status: "ok", channel: `huggingface_${endpoint}`, command: `huggingface-${endpoint}`, query, count: items.length, items };
}

async function openrouterModels(query, count) {
  const data = await fetchJson("https://openrouter.ai/api/v1/models");
  const q = query.toLowerCase();
  const items = (data.data ?? [])
    .filter((model) => `${model.id} ${model.name} ${model.description ?? ""}`.toLowerCase().includes(q))
    .slice(0, count)
    .map((model) => ({
      id: model.id,
      name: model.name,
      url: `https://openrouter.ai/${model.id}`,
      context_length: model.context_length ?? null,
      prompt_price_per_token: model.pricing?.prompt ?? null,
      completion_price_per_token: model.pricing?.completion ?? null,
      image_price: model.pricing?.image ?? null,
      top_provider: model.top_provider ?? null,
      supported_parameters: model.supported_parameters ?? [],
    }));
  return {
    status: "ok",
    channel: "openrouter_marketplace",
    command: "openrouter-models",
    query,
    count: items.length,
    items,
    caveat: "OpenRouter exposes model catalog and token pricing, not application-level revenue or usage demand.",
  };
}

async function replicateSearch(query, count) {
  const data = await fetchJson(`https://replicate.com/api/explore?query=${encodeURIComponent(query)}`);
  const sourceItems = [
    ...(data.featured_models ?? []),
    ...(data.official_models ?? []),
    ...(data.popular_models ?? []),
  ];
  const seen = new Set();
  const items = [];
  for (const model of sourceItems) {
    const key = `${model.username}/${model.name}`;
    if (seen.has(key)) continue;
    seen.add(key);
    items.push({
      id: key,
      url: `https://replicate.com/${key}`,
      username: model.username,
      name: model.name,
      description: model.description ?? null,
      run_count: model.run_count ?? null,
      run_count_display: model.run_count_display ?? null,
      is_official: model.is_official ?? null,
    });
    if (items.length >= count) break;
  }
  return {
    status: "ok",
    channel: "replicate_marketplace",
    command: "replicate-search",
    query,
    count: items.length,
    items,
    caveat: "Replicate explore API returns discovery and run-count signals, not customer revenue or complete market demand.",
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
    if (command === "npm-search") output = await npmSearch(arg, count);
    else if (command === "npm-package") output = await npmPackage(arg);
    else if (command === "pypi-package") output = await pypiPackage(arg);
    else if (command === "pypi-search") output = exaSearch("pypi", command, arg, count, `site:pypi.org/project ${arg} python package github issues`, "PyPI has no stable public search API in this environment; use returned links as discovery, then run pypi-package for selected candidates.");
    else if (command === "huggingface-models") output = await huggingface("models", arg, count);
    else if (command === "huggingface-spaces") output = await huggingface("spaces", arg, count);
    else if (command === "openrouter-models") output = await openrouterModels(arg, count);
    else if (command === "replicate-search") output = await replicateSearch(arg, count);
    else {
      usage();
      process.exit(2);
    }
    console.log(JSON.stringify(output, null, 2));
  } catch (error) {
    console.log(JSON.stringify({
      status: "error",
      channel: "dev_ai_market_search",
      command,
      input: arg,
      error: error instanceof Error ? error.message : String(error),
    }, null, 2));
    process.exit(1);
  }
}

main();
