# Search Tool For Paperclip

[English README](README.en.md)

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

## 搜索能力分组

| 能力组 | 适合搜索什么 | 对 OPC 公司的价值 | 主要渠道 |
| --- | --- | --- | --- |
| 移动 App / ASO | App idea、关键词热度、竞品、榜单、评分、评论、订阅/IAP 线索 | 适合发现“小赌注”移动产品，快速判断关键词空间、竞争强度和商业化可能 | Apple App Store、Google Play、Sonar ASO |
| 浏览器插件 / 轻量工具 | Chrome extension、用户数、评分、公开评论片段、插件定位、隐私/权限抱怨 | 插件类产品非常适合近零 OPC：范围小、发布快、分发渠道明确、可通过差评找切口 | Chrome Web Store |
| 垂直 Marketplace | Shopify app、WordPress plugin、Figma plugin、VS Code extension 的安装量、评分、评论、定价、更新时间 | 高密度商业化小工具市场，能直接看到用户是否安装、是否付费、现有方案是否维护良好 | Shopify App Store、WordPress Plugin、Figma Community、VS Code Marketplace |
| B2B SaaS 评论 / 替代品 | 差评、pricing complaint、pros/cons、替代品、buyer language、ROI 线索 | 帮助 OPC 避免只看厂商营销页，用真实买家语言判断企业痛点、预算和切入点 | G2、Capterra、Trustpilot、TrustRadius、Exa constrained routes |
| 收入案例 / 商业化证明 | MRR/ARR、indie founder case、micro-SaaS、付费路径、定价方式 | 用来判断“类似小产品是否真的赚到钱”，但必须区分 founder-claimed 和 verified revenue | Starter Story、Indie Hackers、Product Hunt、Exa constrained routes |
| 开源复用 / Developer 生态 | 开源项目、代码实现、issues pain、NPM/PyPI 包、维护缺口、开发者插件 | 降低重复造轮子风险，判断是否能直接复用已有能力，或从维护缺口发现 developer tool 机会 | GitHub、NPM、PyPI、VS Code Marketplace、Hacker News |
| AI Workflow / 模型与 API 市场 | 模型趋势、Space/demo、API 价格、上下文窗口、run count、可复用 AI 能力 | 帮助 OPC 判断 AI 产品的技术底座、成本结构和可组合能力，但不能单独证明应用需求 | Hugging Face Models/Spaces、Replicate、OpenRouter |
| 用户痛点 / 社区反馈 | 用户原话、重复抱怨、Ask/Show 讨论、替代方案、反对意见 | 用来验证问题是否真实存在，获取自然语言表达和反证，避免只靠主观想象 | Hacker News、Reddit、Twitter/X、GitHub Issues |
| 中文社交 / 内容渠道 | 小红书笔记和评论、微博热点、微信公众号文章、中文长文、消费/创作者场景 | 帮助发现中文市场的真实表达、内容传播角度和本土化需求 | 小红书、微博、微信公众号、Bilibili、抖音 |
| 视频 / 教程 / 内容趋势 | YouTube/B站视频、教程生态、字幕、UP 主内容、视频搜索趋势 | 适合判断某类 workflow 是否有学习需求、内容需求和潜在获客话题 | YouTube、Bilibili |
| 招聘 / 公司预算信号 | 岗位、公司 profile、职责、工具栈、重复招聘模式 | 判断企业是否愿意为某类问题投入人力预算，是 B2B 需求验证的辅助证据 | LinkedIn MCP、Exa constrained job search |
| 趋势 / 持续监控 | 关键词趋势、RSS feed、HN/newest、newsletter、博客更新 | 用于监控时机和注意力变化，不单独作为需求验证 | Google Trends、RSS/Atom |
| 通用受限发现 | source-constrained web discovery、pricing page、review page、revenue case fallback | 当没有一手 API 时用于发现候选来源，再回到官方页或 detail 工具验证 | Exa MCP constrained routes |

## 渠道索引

| 渠道 | 工具入口 | 主要用途 | 关键限制 |
| --- | --- | --- | --- |
| Apple App Store | `search-tool app-store` | iOS App 竞品、评分、评论、榜单、公开 ASO proxy | 无真实收入/下载/ASA popularity |
| Google Play | `search-tool google-play` | Android App autocomplete、安装量区间、评论、相似应用 | 抓取受页面/地区影响 |
| Sonar ASO | `search-tool sonar` | 付费 ASO popularity、difficulty、suggestions | 需要 `SONAR_API_KEY` |
| Chrome Web Store | `search-tool chrome` | 浏览器插件用户数、评分、公开评论片段 | 非完整低星评论 API |
| Shopify / WordPress / Figma / VS Code | `search-tool marketplace ...` | 垂直小工具市场信号 | Shopify/Figma 需要 Exa 发现后验证 |
| G2 / Capterra / Trustpilot / TrustRadius | `search-tool research ...` | B2B review、差评、替代品、pricing complaint | Exa constrained，不是一手结构化 API |
| Starter Story / Indie Hackers | `search-tool research ...` | 收入案例、founder story、MRR 线索 | 多数是 founder-claimed |
| Product Hunt | `search-tool product-hunt` | launch、topic、post comments | 需要 `PRODUCT_HUNT_TOKEN` |
| GitHub | `search-tool github ...` | 开源复用、代码、issues pain | 需要 `gh`；存在不等于需求 |
| NPM / PyPI | `search-tool dev-ai ...` | 包生态、维护情况、开发者需求线索 | 下载量不等于付费意愿 |
| Hugging Face / Replicate / OpenRouter | `search-tool dev-ai ...` | AI 模型/API 市场和成本结构 | 模型热度不等于应用需求 |
| Hacker News / Reddit / Twitter/X | `search-tool community ...` | 社区反馈、用户原话、build in public | 依赖公开 API 或本机 CLI/session |
| 小红书 / 微信公众号 / 微博 | `search-tool community xhs-*` / `wechat` / `mcp` | 中文市场痛点、文章、热点、内容语言 | 部分需要登录或浏览器授权 |
| YouTube / Bilibili | `search-tool video ...` | 视频趋势、教程、字幕、内容需求 | 依赖 `yt-dlp` / `bili`，平台可能 challenge |
| LinkedIn | `search-tool mcp linkedin-*` | 招聘和公司预算信号 | 依赖 MCP 和登录/session |
| RSS / Google Trends | `search-tool rss` / `trends` | 持续监控、时机信号 | 不能单独证明需求 |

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
