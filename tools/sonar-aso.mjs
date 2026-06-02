#!/usr/bin/env node

import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const BASE_URL = "https://trysonar.app/api/v1";

function loadEnvFile() {
  const candidates = [
    process.env.SEARCH_TOOL_ENV,
    resolve(__dirname, "sonar.env"),
    resolve(__dirname, ".env"),
  ].filter(Boolean);

  const envPath = candidates.find((candidate) => existsSync(candidate));
  if (!envPath) return;

  const text = readFileSync(envPath, "utf8");
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#") || !line.includes("=")) continue;
    const index = line.indexOf("=");
    const key = line.slice(0, index).trim();
    const value = line.slice(index + 1).trim();
    if (key && process.env[key] === undefined) process.env[key] = value;
  }
}

function usage() {
  console.error(`Usage:
  sonar-aso.mjs keyword-search "QUERY" [ios|android] [country] [limit]
  sonar-aso.mjs keyword-suggestions "QUERY" [ios|android] [country] [limit]
  sonar-aso.mjs app-search "QUERY" [ios|android] [country] [limit]
  sonar-aso.mjs app-lookup APP_ID [ios|android] [country]
  sonar-aso.mjs app-reviews APP_ID [ios|android] [country] [limit]
  sonar-aso.mjs keyword-scan "QUERY" [ios|android] [country] [limit]
`);
}

function normalizeStore(value = "ios") {
  const store = String(value).toLowerCase();
  if (store === "ios" || store === "android") return store;
  throw new Error(`Invalid store "${value}". Use ios or android.`);
}

function normalizeCountry(value = "us") {
  return String(value || "us").toLowerCase();
}

function normalizeLimit(value, fallback = 10) {
  const parsed = Number.parseInt(value ?? "", 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback;
  return Math.min(parsed, 50);
}

async function request(path, params = {}) {
  const url = new URL(`${BASE_URL}${path}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${process.env.SONAR_API_KEY}` },
      signal: controller.signal,
    });
    const text = await response.text();
    let body;
    try {
      body = text ? JSON.parse(text) : {};
    } catch {
      body = { raw: text };
    }

    if (!response.ok) {
      const err = new Error(`Sonar API ${response.status} ${response.statusText}`);
      err.body = body;
      throw err;
    }

    return body;
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new Error(`Sonar API timeout for ${url.pathname}`);
    }
    if (error instanceof TypeError) {
      throw new Error(`Sonar API network error for ${url.pathname}: ${error.message}`);
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

function sliceData(body, limit) {
  if (Array.isArray(body?.data)) return { ...body, data: body.data.slice(0, limit) };
  return body;
}

function print(body) {
  process.stdout.write(`${JSON.stringify(body, null, 2)}\n`);
}

async function main() {
  loadEnvFile();
  if (!process.env.SONAR_API_KEY) {
    throw new Error("SONAR_API_KEY is not set. Put it in tools/sonar.env or export it.");
  }

  const [command, queryOrId, storeArg, countryArg, limitArg] = process.argv.slice(2);
  if (!command || !queryOrId) {
    usage();
    process.exitCode = 2;
    return;
  }

  const store = normalizeStore(storeArg);
  const country = normalizeCountry(countryArg);
  const limit = normalizeLimit(limitArg);

  if (command === "keyword-search") {
    const body = await request("/keywords/search", { q: queryOrId, store, country });
    print(sliceData(body, limit));
    return;
  }

  if (command === "keyword-suggestions") {
    const body = await request("/keywords/suggestions", { q: queryOrId, store, country, limit });
    print(sliceData(body, limit));
    return;
  }

  if (command === "app-search") {
    const body = await request("/apps/search", { q: queryOrId, store, country, limit });
    print(sliceData(body, limit));
    return;
  }

  if (command === "app-lookup") {
    const body = await request("/apps/lookup", { id: queryOrId, store, country });
    print(body);
    return;
  }

  if (command === "app-reviews") {
    const body = await request("/apps/reviews", { id: queryOrId, store, country, limit });
    print(sliceData(body, limit));
    return;
  }

  if (command === "keyword-scan") {
    const [keywords, suggestions, apps] = await Promise.all([
      request("/keywords/search", { q: queryOrId, store, country }),
      request("/keywords/suggestions", { q: queryOrId, store, country, limit }),
      request("/apps/search", { q: queryOrId, store, country, limit }),
    ]);
    print({
      query: queryOrId,
      store,
      country,
      keywords: sliceData(keywords, limit).data ?? [],
      suggestions: sliceData(suggestions, limit).data ?? [],
      apps: sliceData(apps, limit).data ?? [],
      notes: [
        "Sonar returns ASO keyword and app metadata. Do not infer revenue/downloads unless present in the returned fields.",
        "If reviews are empty or unavailable, use App Store / Google Play review helpers as fallback.",
      ],
    });
    return;
  }

  usage();
  process.exitCode = 2;
}

main().catch((error) => {
  console.error(error.message);
  if (error.body) console.error(JSON.stringify(error.body, null, 2));
  process.exitCode = 1;
});
