# Paperclip Search Capability Guide

This guide is the portable version of the near-zero OPC search capability. It is meant to be copied into a Paperclip company docs directory and referenced by agent instructions.

## Rule

Classify the search intent first, then choose the source-specific route. Do not default to a generic web search when a dedicated route exists.

## Intent Router

| Intent | Primary route | Fallback | Evidence standard |
| --- | --- | --- | --- |
| Broad web/current examples | Exa MCP through `research-routes` or direct `mcporter` | Source-specific reverse search | Links, source type, claim/evidence separation |
| Open-source reuse | GitHub CLI | Web discovery then GitHub verification | Repo URL, stars/forks, last push, license, fit |
| User pain | Reddit/HN/GitHub Issues | Exa constrained forum/support search | Direct user language and repeated pattern |
| Early launch feedback | Product Hunt helper | Exa `site:producthunt.com/posts` then Product Hunt detail/comments | Post URL, comments, votes, maker vs user separation |
| App market signal | App Store / Google Play / Chrome Web Store helpers | Exa product/review search | Store URL, rating, review count, installs/users, reviews |
| Mobile ASO | Sonar ASO, App Store, Google Play | Google Trends, public ASO proxy | Keyword popularity/difficulty when returned, competitors, reviews |
| Plugin/small-tool marketplace | Marketplace helper | Official pricing pages, GitHub Issues | Installs/users, rating, review count, price, update recency |
| B2B SaaS pain | `research-routes b2b-reviews` or specific review route | Official pricing, Reddit/HN, jobs | Review URL, complaint text, pricing complaint, alternatives |
| Revenue cases | `research-routes revenue-cases/starterstory/indiehackers` | Product pages, founder posts | verified / founder-claimed / marketplace-visible / repost / inferred |
| Developer tools | NPM, PyPI detail, VS Code, GitHub Issues | Exa constrained package search | Downloads/installs, last update, repo/issues, maintenance gap |
| AI workflow/model trend | Hugging Face, Replicate, OpenRouter | Product Hunt, GitHub, pricing pages | Model/Space URL, likes/downloads/run counts, pricing/cost |
| Trends/monitoring | Google Trends, RSS | Exa current discussion search | Timing signal only, not demand proof |

## Output Contract

Every research task should output:

- query intent
- sources searched
- key findings
- evidence links
- counter-signals or uncertainty
- recommended next action

## Route Caveats

- Exa constrained routes are not first-party structured APIs.
- Exa route raw output is capped by `OPC_SEARCH_RAW_LIMIT`, default `12000`, and may return `raw_truncated: true`.
- Chrome Web Store reviews are public HTML snippets only.
- Shopify and Figma broad discovery is Exa-constrained and must be verified at official pages.
- PyPI keyword search is anti-bot prone; use known package detail or Exa fallback.
- Sonar returns ASO metrics only; do not infer revenue/downloads unless fields are returned.
