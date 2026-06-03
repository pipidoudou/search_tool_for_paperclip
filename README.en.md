# Search Tool For Paperclip

[中文 README](README.md)

Search Tool For Paperclip is a collection of source-specific search helpers and Paperclip instruction templates. Its purpose is to help Paperclip agents choose the right information source for each research intent instead of defaulting to generic web search.

It is designed for near-zero OPCs: small, AI-native companies where agents do much of the execution and the operator needs fast, evidence-based decisions.

## Why Search Matters For OPC Companies

For an OPC company, the bottleneck is often not coding speed. The real bottleneck is finding real problems, validating commercial potential, reusing existing capabilities, and avoiding false demand. In the AI era, building is faster, but building the wrong thing is also easier.

Search matters because it provides:

- product discovery infrastructure
- commercial evidence from reviews, pricing pages, revenue cases, and marketplace signals
- autonomous routing for agents
- reduced risk of rebuilding existing open-source or marketplace tools
- better build-in-public and content research
- auditable decisions with evidence, counter-signals, and limitations

This project is not a universal search engine. It is a set of source-specific search routes.

## Supported Channels

| Channel | Entry | OPC Value | Main Limitation |
| --- | --- | --- | --- |
| Apple App Store | `search-tool app-store` | Mobile app opportunity validation, competitors, ratings, reviews, charts, public ASO proxy | No true Apple Search Ads popularity, revenue, or download estimates |
| Google Play | `search-tool google-play` | Android app validation, autocomplete, install ranges, ratings, reviews, similar apps, charts | Scraping may be affected by page or regional changes |
| Sonar ASO | `search-tool sonar` | Paid ASO keyword popularity/difficulty/suggestions/app metadata | Requires `SONAR_API_KEY`; do not infer revenue/downloads unless returned |
| Chrome Web Store | `search-tool chrome` | Browser extension opportunities, users, ratings, public review snippets | Review snippets are not complete low-star/support coverage |
| Shopify App Store | `search-tool marketplace shopify-*` | Ecommerce micro-tool opportunities, pricing, ratings, merchant pain | Broad search uses Exa constrained discovery |
| WordPress Plugin | `search-tool marketplace wordpress-*` | Plugin opportunities, active installs, ratings, updates, support/review snippets | Review extraction is forum-based and incomplete |
| Figma Community | `search-tool marketplace figma-search` | Design/AI workflow plugin opportunities | Uses Exa constrained discovery |
| VS Code Marketplace | `search-tool marketplace vscode-*` | Developer-tool extension opportunities, installs, ratings, updates | Popularity does not prove willingness to pay |
| G2 / Capterra / Trustpilot / TrustRadius | `search-tool research ...` | B2B SaaS complaints, alternatives, pricing objections, buyer language | Exa constrained routes, not first-party structured APIs |
| Starter Story / Indie Hackers | `search-tool research ...` | Founder revenue cases and monetization examples | Usually founder-claimed, not audited revenue |
| Product Hunt | `search-tool product-hunt` | Launch feedback, topics, comments, early product reactions | Requires `PRODUCT_HUNT_TOKEN`; no general post full-text API |
| Hacker News | `search-tool community hn-*` | Developer pain, Ask HN / Show HN feedback, early technical reactions | Algolia public index only; deep comment reading needs item follow-up |
| Reddit | `search-tool community reddit-*` | User language, repeated complaints, alternatives | Requires `rdt` CLI; login/rate limits depend on local setup |
| Twitter / X | `search-tool community twitter-*` | Build-in-public, founder/operator discussion, current trends | Requires `twitter` CLI and session state |
| Xiaohongshu | `search-tool community xhs-*` | Chinese consumer/creator pain, comments, content language | Requires `xhs` CLI and session; read-only unless explicitly approved |
| GitHub | `search-tool github ...` | Open-source reuse, issue pain, maintenance gaps | Requires GitHub CLI; existence is not demand |
| NPM / PyPI | `search-tool dev-ai ...` | Developer ecosystem signals and package maintenance | Downloads/popularity do not prove payment intent |
| Hugging Face / Replicate / OpenRouter | `search-tool dev-ai ...` | AI workflow discovery, model usage signals, API cost structure | Model popularity is not application-level demand |
| RSS / Google Trends | `search-tool rss`, `search-tool trends` | Monitoring and trend/timing signals | Not demand validation by itself |
| YouTube | `search-tool video youtube-*` | Video trends, tutorials, subtitles, content-market signals | Requires `yt-dlp`; YouTube may challenge or fail transiently |
| Bilibili | `search-tool video bilibili-*` | Chinese video trends, creator content, tutorial demand | Requires `bili` CLI and session state |
| WeChat Official Accounts | `search-tool wechat ...` | Chinese long-form articles, industry views, distribution signals | Sogou is unattended fallback; latest originals need WeRead/browser authorization |
| Weibo / Douyin / LinkedIn | `search-tool mcp ...` | Weibo trends/content, Douyin link parsing, LinkedIn hiring/company budget signals | Requires `mcporter`, MCP servers, login/API keys |
| Exa MCP constrained routes | `search-tool research` fallback | Source-constrained discovery for reviews, revenue, Shopify/Figma | May hit rate limits; output is capped |

## Install

```bash
git clone https://github.com/pipidoudou/search_tool_for_paperclip.git
cd search_tool_for_paperclip
npm run install:deps
cp .env.example .env
```

Install into a Paperclip company:

```bash
export PAPERCLIP_COMPANY_ROOT="/path/to/paperclip/companies/<company-id>"
bash scripts/install-to-paperclip.sh "$PAPERCLIP_COMPANY_ROOT"
```

Install instructions into an agent:

```bash
bash scripts/install-to-paperclip.sh "$PAPERCLIP_COMPANY_ROOT" "/path/to/agent/instructions"
```

## Usage

```bash
"$PAPERCLIP_COMPANY_ROOT/tools/search-tool" chrome search "tab manager" 10
"$PAPERCLIP_COMPANY_ROOT/tools/search-tool" marketplace wordpress-search "booking calendar" 10
"$PAPERCLIP_COMPANY_ROOT/tools/search-tool" research b2b-reviews "email automation" 5
"$PAPERCLIP_COMPANY_ROOT/tools/search-tool" dev-ai npm-search "markdown editor" 10
```

See [docs/commands.md](docs/commands.md) for more commands.

## Acknowledgements

Thanks to [Paperclip](https://github.com/paperclipai/paperclip) for providing the AI-agent company control plane.

Thanks to [Agent-Reach](https://github.com/Panniantong/Agent-Reach) for inspiring the idea of giving agents multi-channel internet reach. This project adapts that spirit to installable Paperclip search routes and agent instructions.
