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

## Search Capability Groups

| Capability Group | Best For | OPC Value | Main Channels |
| --- | --- | --- | --- |
| Mobile App / ASO | App ideas, keyword demand, competitors, charts, ratings, reviews, subscription/IAP clues | Finds small mobile bets and screens keyword space, competition, and monetization gravity | Apple App Store, Google Play, Sonar ASO |
| Browser Extensions / Lightweight Tools | Chrome extensions, users, ratings, public review snippets, positioning, privacy/permission complaints | Extension products fit near-zero OPC well: narrow scope, fast shipping, clear distribution, review-driven wedges | Chrome Web Store |
| Vertical Marketplaces | Shopify apps, WordPress plugins, Figma plugins, VS Code extensions, installs, ratings, pricing, update recency | High-density markets for small commercial tools; shows whether users install, pay, complain, and whether incumbents are maintained | Shopify App Store, WordPress Plugin, Figma Community, VS Code Marketplace |
| B2B SaaS Reviews / Alternatives | Negative reviews, pricing complaints, pros/cons, alternatives, buyer language, ROI clues | Keeps OPC decisions grounded in buyer language rather than vendor marketing pages | G2, Capterra, Trustpilot, TrustRadius, Exa constrained routes |
| Revenue Cases / Commercial Proof | MRR/ARR, indie founder cases, micro-SaaS, pricing paths | Checks whether similar small products have actually made money, while separating founder-claimed from verified revenue | Starter Story, Indie Hackers, Product Hunt, Exa constrained routes |
| Open Source Reuse / Developer Ecosystem | Open-source projects, code examples, issue pain, NPM/PyPI packages, maintenance gaps | Reduces rebuilding, identifies reusable capabilities, and surfaces developer-tool opportunities | GitHub, NPM, PyPI, VS Code Marketplace, Hacker News |
| AI Workflow / Model And API Market | Model trends, Spaces/demos, API pricing, context windows, run counts, reusable AI capabilities | Helps evaluate AI product building blocks and cost structure, but does not prove application demand by itself | Hugging Face Models/Spaces, Replicate, OpenRouter |
| User Pain / Community Feedback | User language, repeated complaints, Ask/Show discussions, alternatives, objections | Validates whether a problem is real and captures natural wording, counter-signals, and objections | Hacker News, Reddit, Twitter/X, GitHub Issues |
| Chinese Social / Content Channels | Xiaohongshu notes/comments, Weibo trends, WeChat articles, Chinese long-form content, consumer/creator scenes | Finds local market language, content angles, and China-specific demand patterns | Xiaohongshu, Weibo, WeChat Official Accounts, Bilibili, Douyin |
| Video / Tutorials / Content Trends | YouTube/Bilibili videos, tutorial ecosystems, subtitles, creator content, video search trends | Useful for judging learning demand, workflow demand, and acquisition/content angles | YouTube, Bilibili |
| Hiring / Company Budget Signals | Jobs, company profiles, responsibilities, stacks, repeated hiring patterns | Supports B2B validation by checking whether companies spend headcount on the problem | LinkedIn MCP, Exa constrained job search |
| Trends / Monitoring | Keyword trends, RSS feeds, HN/newest, newsletters, blogs | Monitors timing and attention, but should not be treated as standalone demand validation | Google Trends, RSS/Atom |
| General Constrained Discovery | Source-constrained web discovery, pricing pages, review pages, revenue-case fallback | Discovers candidate sources when no first-party API exists, then routes back to official/detail verification | Exa MCP constrained routes |

## Channel Index

| Channel | Entry | Main Use | Key Limitation |
| --- | --- | --- | --- |
| Apple App Store | `search-tool app-store` | iOS competitors, ratings, reviews, charts, public ASO proxy | No true revenue/download/ASA popularity |
| Google Play | `search-tool google-play` | Android autocomplete, install ranges, reviews, similar apps | Scraping depends on page/region |
| Sonar ASO | `search-tool sonar` | Paid ASO popularity, difficulty, suggestions | Requires `SONAR_API_KEY` |
| Chrome Web Store | `search-tool chrome` | Extension users, ratings, public review snippets | Not a complete low-star review API |
| Shopify / WordPress / Figma / VS Code | `search-tool marketplace ...` | Vertical marketplace signals | Shopify/Figma require Exa discovery then verification |
| G2 / Capterra / Trustpilot / TrustRadius | `search-tool research ...` | B2B reviews, complaints, alternatives, pricing objections | Exa constrained, not first-party structured APIs |
| Starter Story / Indie Hackers | `search-tool research ...` | Revenue cases, founder stories, MRR clues | Usually founder-claimed |
| Product Hunt | `search-tool product-hunt` | Launches, topics, post comments | Requires `PRODUCT_HUNT_TOKEN` |
| GitHub | `search-tool github ...` | Open-source reuse, code, issue pain | Requires `gh`; existence is not demand |
| NPM / PyPI | `search-tool dev-ai ...` | Package ecosystem and maintenance signals | Downloads do not prove willingness to pay |
| Hugging Face / Replicate / OpenRouter | `search-tool dev-ai ...` | AI model/API market and cost structure | Model popularity is not application demand |
| Hacker News / Reddit / Twitter/X | `search-tool community ...` | Community feedback, user language, build in public | Depends on public API or local CLI/session |
| Xiaohongshu / WeChat / Weibo | `search-tool community xhs-*` / `wechat` / `mcp` | Chinese market pain, articles, trends, content language | Some routes require login or browser authorization |
| YouTube / Bilibili | `search-tool video ...` | Video trends, tutorials, subtitles, content demand | Requires `yt-dlp` / `bili`; platforms may challenge |
| LinkedIn | `search-tool mcp linkedin-*` | Hiring and company budget signals | Requires MCP and login/session |
| RSS / Google Trends | `search-tool rss` / `trends` | Monitoring and timing signals | Does not prove demand alone |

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
