#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const companyRoot = process.env.PAPERCLIP_COMPANY_ROOT
  || resolve(__dirname, "..");

const routes = {
  "b2b-reviews": {
    channel: "b2b_review_sites",
    query: (q) => `(site:g2.com/products OR site:capterra.com OR site:trustradius.com OR site:trustpilot.com) ${q} reviews alternatives complaints pricing`,
    purpose: "Find B2B SaaS review pages, negative reviews, alternatives, pricing complaints, and replacement signals.",
    evidence_standard: "Prefer direct review snippets and official review pages. Separate repeated user complaints from vendor marketing and Exa summaries.",
  },
  "g2": {
    channel: "g2_reviews",
    query: (q) => `site:g2.com/products ${q} reviews "What do you dislike" pricing alternatives`,
    purpose: "Find G2 review pages and dislike snippets.",
    evidence_standard: "Use G2 as review/pain evidence only when direct review-page links or quoted review snippets are returned.",
  },
  "capterra": {
    channel: "capterra_reviews",
    query: (q) => `site:capterra.com ${q} reviews pros cons pricing`,
    purpose: "Find Capterra product reviews and pros/cons.",
    evidence_standard: "Use as B2B review evidence; verify official product pages when choosing candidates.",
  },
  "trustpilot": {
    channel: "trustpilot_reviews",
    query: (q) => `site:trustpilot.com/review ${q} reviews complaints`,
    purpose: "Find Trustpilot complaint/review pages.",
    evidence_standard: "Useful for consumer/SaaS reputation pain. Watch for review-bombing and support disputes.",
  },
  "trustradius": {
    channel: "trustradius_reviews",
    query: (q) => `site:trustradius.com/products ${q} reviews pros cons alternatives`,
    purpose: "Find TrustRadius product review pages.",
    evidence_standard: "Use for B2B buyer language and alternatives, not as standalone demand proof.",
  },
  "revenue-cases": {
    channel: "revenue_case_search",
    query: (q) => `(site:starterstory.com OR site:indiehackers.com OR site:levels.io OR site:medium.com OR site:substack.com) ${q} revenue MRR ARR profitable founder startup case study`,
    purpose: "Find monetization cases and founder-reported revenue stories.",
    evidence_standard: "Classify revenue as verified revenue, founder-claimed, marketplace visible, or repost/summary. Do not treat popularity as revenue.",
  },
  "starterstory": {
    channel: "starter_story",
    query: (q) => `site:starterstory.com ${q} revenue MRR founder story`,
    purpose: "Find Starter Story business cases.",
    evidence_standard: "Starter Story is usually interview/founder-claimed unless independent verification is present.",
  },
  "indiehackers": {
    channel: "indie_hackers",
    query: (q) => `site:indiehackers.com ${q} revenue MRR product founder`,
    purpose: "Find Indie Hackers founder/operator monetization discussions.",
    evidence_standard: "Classify as founder-claimed unless payment screenshots, marketplace data, or third-party confirmation are linked.",
  },
  "creator-products": {
    channel: "creator_product_marketplaces",
    query: (q) => `(site:gumroad.com OR site:lemonsqueezy.com OR site:etsy.com OR site:amazon.com) ${q} template tool reviews price`,
    purpose: "Find templates, digital products, creator tools, and non-SaaS monetization examples.",
    evidence_standard: "Marketplace price and sales/review counts are signals; seller claims need labeling.",
  },
  "communities": {
    channel: "public_communities",
    query: (q) => `(site:discord.com/invite OR site:discord.gg OR site:t.me OR site:slack.com) ${q} community workflow pain help`,
    purpose: "Discover public communities where pain can be researched further.",
    evidence_standard: "Community discovery is not demand validation. Capture public links and decide whether human-approved joining is warranted.",
  },
  "newsletters": {
    channel: "newsletter_narratives",
    query: (q) => `(site:substack.com OR site:medium.com OR site:beehiiv.com) ${q} founder workflow trend market`,
    purpose: "Find narratives, trend essays, and operator discussion.",
    evidence_standard: "Use as trend/context only; must be paired with review, pricing, usage, or direct user-pain evidence.",
  },
};

const RAW_LIMIT = Number.parseInt(process.env.OPC_SEARCH_RAW_LIMIT ?? "12000", 10);

function usage() {
  console.error(`Usage:
  research-routes.mjs ROUTE "QUERY" [count]

Routes:
  ${Object.keys(routes).join("\n  ")}

All routes call company Exa through mcporter with a source-constrained query.
`);
}

function callExa(routeName, query, count) {
  const route = routes[routeName];
  const sourceQuery = route.query(query);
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
    channel: route.channel,
    route: routeName,
    query,
    source_query: sourceQuery,
    purpose: route.purpose,
    evidence_standard: route.evidence_standard,
    raw: result.stdout.trim().slice(0, RAW_LIMIT),
    raw_truncated: result.stdout.trim().length > RAW_LIMIT,
    caveat: "This is a source-constrained Exa route, not a first-party structured API. Verify selected candidates at official pages before making a product decision.",
  };
}

const [routeName, query, countRaw] = process.argv.slice(2);
const count = Number.parseInt(countRaw ?? "5", 10);

if (!routeName || !query || !routes[routeName] || Number.isNaN(count) || count <= 0) {
  usage();
  process.exit(2);
}

try {
  console.log(JSON.stringify(callExa(routeName, query, count), null, 2));
} catch (error) {
  console.log(JSON.stringify({
    status: "error",
    channel: "research_routes",
    route: routeName,
    query,
    error: error instanceof Error ? error.message : String(error),
  }, null, 2));
  process.exit(1);
}
