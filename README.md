# Search Tool For Paperclip

> 默认文档语言：中文。English version is available after the Chinese version.

Search Tool For Paperclip 是一组面向 Paperclip Agent 的搜索工具和 Instructions 模板，目标是让 Agent 根据搜索目的自主选择正确的信息源，而不是把所有问题都丢给泛 Web Search。

它适合用于近零 OPC（One-Person Company / Operator-Controlled AI Company）这类 AI-native 公司形态：公司规模小、Agent 执行多、决策节奏快，因此更需要稳定、可复用、可审计的搜索能力。

## 为什么搜索能力对 OPC 公司重要

OPC 公司的核心约束不是“能不能写代码”，而是能否持续找到真实问题、判断商业化可能、快速复用外部能力，并避免把时间浪费在伪需求上。AI 时代让构建速度大幅提升，但也放大了错误方向的成本：如果 idea、市场、竞品、定价、用户痛点判断不可靠，Agent 越高效，浪费越快。

搜索能力对 OPC 公司尤其重要：

- 它是产品发现的基础设施：OPC 需要持续寻找小而清晰、能快速验证、适合近零人力运营的产品机会。
- 它是商业化判断的证据来源：评分、评论、差评、定价页、收入案例、招聘信号，比主观 brainstorm 更接近真实市场。
- 它是 Agent 自主性的前提：Agent 只有知道“什么搜索目的该用什么渠道”，才可能独立完成机会研究、竞品分析、技术复用判断。
- 它降低重复造轮子的风险：GitHub、NPM、PyPI、VS Code Marketplace、Hugging Face 等渠道能帮助判断是否已有开源/低成本能力可复用。
- 它支持 build in public 和内容增长：Product Hunt、HN、RSS、社媒/社区线索能帮助发现早期反馈、表达方式和传播角度。
- 它让判断可复盘：搜索结果必须包含来源、证据等级、反证和限制，方便 CEO/CPO/Reviewer 后续质疑和复盘。

本项目不是一个“万能搜索引擎”，而是一组 source-specific search routes：先判断搜索意图，再选择最匹配的信息源。

## 支持的搜索渠道

| 渠道 | 工具入口 | 对 OPC 的价值 | 主要限制 |
| --- | --- | --- | --- |
| Apple App Store | `search-tool app-store` | 验证移动 App 小赌注机会，查看竞品、评分、评论、榜单、公开 ASO proxy | 不能提供真实 Apple Search Ads popularity、收入或下载估算 |
| Google Play | `search-tool google-play` | 验证 Android 应用机会，查看 autocomplete、安装量区间、评分、评论、相似应用、榜单 | Google Play 抓取可能受页面结构和地区影响 |
| Sonar ASO | `search-tool sonar` | 获取付费 ASO 关键词 popularity、difficulty、suggestions、app metadata，用于移动 App idea 筛选 | 需要 `SONAR_API_KEY`；不要推断未返回的收入/下载数据 |
| Chrome Web Store | `search-tool chrome` | 发现浏览器插件机会，查看用户数、评分、公开评论片段、插件定位 | reviews 只抓公开 HTML snippets，不保证完整低星评论或 support thread |
| Shopify App Store | `search-tool marketplace shopify-*` | 发现小型电商工具机会，查看定价、评分、评论、merchant pain | broad search 通过 Exa constrained discovery，需要官方页二次验证 |
| WordPress Plugin | `search-tool marketplace wordpress-*` | 验证插件型产品机会，查看 active installs、评分、更新、support/review snippets | 评论来自公开 support forum，分页/星级筛选不完整 |
| Figma Community / Plugin | `search-tool marketplace figma-search` | 发现设计/AI workflow 插件机会，查看 pricing/comment snippets | Figma 搜索 JS-heavy，当前通过 Exa constrained discovery |
| VS Code Marketplace | `search-tool marketplace vscode-*` | 验证 developer tool / extension 机会，查看安装量、评分、更新时间 | 不能直接证明付费意愿，需要结合 pricing/GitHub/issues |
| G2 | `search-tool research g2` | 获取 B2B SaaS 差评、替代品、pricing complaint、buyer language | 通过 Exa constrained route，不是一手结构化 API |
| Capterra | `search-tool research capterra` | 获取中小企业软件评论、pros/cons、替代品线索 | 通过 Exa constrained route，需验证官方 review page |
| Trustpilot | `search-tool research trustpilot` | 获取 SaaS/消费软件投诉和服务问题 | 容易有情绪化投诉，需要交叉验证 |
| TrustRadius | `search-tool research trustradius` | 获取 B2B buyer 语言、价格感知、竞品对比、ROI 线索 | 通过 Exa constrained route，不可当完整结构化数据 |
| Starter Story | `search-tool research starterstory` | 寻找“真的赚到钱”的 founder case、MRR/ARR 线索 | 多数是 founder-claimed，不等于 audited revenue |
| Indie Hackers | `search-tool research indiehackers` | 寻找 indie founder、micro-SaaS、side project 商业化经验 | 多为创始人自述，需要标注 evidence class |
| Product Hunt | `search-tool product-hunt` | 查看 launch、topic、post details、comments，判断早期产品反馈 | 需要 `PRODUCT_HUNT_TOKEN`；API 不支持通用 post 全文搜索 |
| Hacker News | 通过公司 MCP/外部 route 配置 | 发现 developer pain、Ask HN / Show HN 反馈、早期技术产品反应 | 本项目提供指南，不内置 HN wrapper |
| Reddit | 通过公司 MCP/外部 route 配置 | 发现用户原话、重复抱怨、替代方案讨论 | 本项目提供指南，不内置 Reddit wrapper |
| GitHub | `gh` / 公司指南 | 判断开源复用、维护缺口、issues pain、技术方案 | 需要本机配置 GitHub CLI；GitHub 存在不等于商业需求 |
| NPM | `search-tool dev-ai npm-*` | 发现 JS/TS 生态需求、包活跃度、维护情况、repo 线索 | 下载量/包流行度不等于用户愿意付费 |
| PyPI | `search-tool dev-ai pypi-package` | 查看 Python 包 detail、版本、发布时间、项目链接 | PyPI keyword search 反爬，当前优先已知包 detail |
| Hugging Face Models | `search-tool dev-ai huggingface-models` | 发现模型趋势、下载量、likes、AI workflow 技术基础 | 模型热度不等于应用层需求 |
| Hugging Face Spaces | `search-tool dev-ai huggingface-spaces` | 发现 AI demo、workflow、用户尝试方向 | Demo 热度需要结合商业化证据 |
| Replicate | `search-tool dev-ai replicate-search` | 查看模型/API 使用趋势、run count、可复用 AI 能力 | run count 不是收入或付费需求 |
| OpenRouter | `search-tool dev-ai openrouter-models` | 查看模型能力、价格、上下文窗口，评估 AI 产品成本结构 | 只说明 API 成本，不证明市场需求 |
| RSS / Atom | `search-tool rss` | 持续监控 HN、博客、newsletter、产品更新等信息源 | RSS 是监控入口，不是需求验证 |
| Google Trends | `search-tool trends` | 判断关键词关注度、趋势方向、时机信号 | 趋势只能说明 attention/timing，不能单独证明需求 |
| Exa MCP constrained routes | `search-tool research` / `marketplace` fallback | 做 source-constrained discovery，如 B2B review、revenue case、Shopify/Figma discovery | 可能遇到免费额度 429；raw output 默认截断 |

## 安装

```bash
git clone https://github.com/pipidoudou/search_tool_for_paperclip.git
cd search_tool_for_paperclip
npm run install:deps
cp .env.example .env
```

如果使用 Product Hunt 或 Sonar，请编辑 `.env`：

```bash
PRODUCT_HUNT_TOKEN=
SONAR_API_KEY=
```

## 安装到 Paperclip 公司

设置目标公司根目录：

```bash
export PAPERCLIP_COMPANY_ROOT="/path/to/paperclip/companies/<company-id>"
```

安装工具和文档：

```bash
bash scripts/install-to-paperclip.sh "$PAPERCLIP_COMPANY_ROOT"
```

如果要同时把搜索工具说明复制到某个 Agent 的 Instructions 目录：

```bash
bash scripts/install-to-paperclip.sh "$PAPERCLIP_COMPANY_ROOT" "/path/to/agent/instructions"
```

安装脚本会复制：

- `tools/*` 到 `$PAPERCLIP_COMPANY_ROOT/tools/search-tool-for-paperclip/`
- 统一 launcher 到 `$PAPERCLIP_COMPANY_ROOT/tools/search-tool`
- 搜索指南到 `$PAPERCLIP_COMPANY_ROOT/docs/guides/search-tool-for-paperclip.md`
- 可选 Agent Instructions 片段到目标 instructions 目录

## 使用方式

Paperclip Agent 推荐通过统一 launcher 调用：

```bash
"$PAPERCLIP_COMPANY_ROOT/tools/search-tool" chrome search "tab manager" 10
"$PAPERCLIP_COMPANY_ROOT/tools/search-tool" marketplace wordpress-search "booking calendar" 10
"$PAPERCLIP_COMPANY_ROOT/tools/search-tool" research b2b-reviews "email automation" 5
"$PAPERCLIP_COMPANY_ROOT/tools/search-tool" dev-ai npm-search "markdown editor" 10
```

更多命令见 [docs/commands.md](docs/commands.md)。

## 证据标准

每次搜索输出至少应包含：

- 搜索意图
- 主通道和 fallback 通道
- 来源链接
- 关键发现
- 该来源能证明什么
- 该来源不能证明什么
- 反证、不确定性和下一步动作

不要把以下内容误当成强证据：

- popularity = demand
- founder-claimed MRR = audited revenue
- Exa snippet = first-party structured API
- Chrome Web Store public snippets = 完整低星评论
- package downloads = willingness to pay

## 密钥安全

不要提交：

- `.env`
- `sonar.env`
- `producthunt.env`
- 带真实 API key 的 `mcporter.json`

使用 `.env.example` 和 `templates/mcporter.example.json` 作为模板。

## 验证

```bash
npm run check
npm run smoke
```

`smoke` 只运行低成本/公开通道。除非检测到 token，否则不会调用 Sonar 或 Product Hunt。

## 致谢

感谢 [Paperclip](https://github.com/paperclipai/paperclip) 项目提供 AI-agent company control plane 的基础，让 Agent 能围绕公司、角色、Issue、运行记录和上下文进行协作。

感谢 [Agent-Reach](https://github.com/Panniantong/Agent-Reach) 项目对“让 Agent 拥有多渠道互联网搜索能力”的启发。本项目借鉴了它的理念，但聚焦于 Paperclip 环境里的可安装搜索能力、搜索路由和 Agent Instructions。

---

# English Version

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
| GitHub | `gh` / guide | Open-source reuse, issue pain, maintenance gaps | Requires GitHub CLI; existence is not demand |
| NPM / PyPI | `search-tool dev-ai ...` | Developer ecosystem signals and package maintenance | Downloads/popularity do not prove payment intent |
| Hugging Face / Replicate / OpenRouter | `search-tool dev-ai ...` | AI workflow discovery, model usage signals, API cost structure | Model popularity is not application-level demand |
| RSS / Google Trends | `search-tool rss`, `search-tool trends` | Monitoring and trend/timing signals | Not demand validation by itself |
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
