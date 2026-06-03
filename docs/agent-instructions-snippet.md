# Search Tool For Paperclip Instructions Snippet

Add this to agents that should perform opportunity/product/search research.

## Search Tools

Use `$PAPERCLIP_COMPANY_ROOT/tools/search-tool` when installed. Do not use Claude adapter native WebSearch as a fallback unless the company explicitly marks it reliable.

Before searching, classify the intent:

- browser extension pain: `search-tool chrome search/detail/reviews`
- mobile app / ASO: `search-tool app-store`, `search-tool google-play`, `search-tool sonar`
- marketplace small tools: `search-tool marketplace`
- B2B review / alternatives / pricing complaints: `search-tool research b2b-reviews`
- revenue cases: `search-tool research revenue-cases`, `starterstory`, `indiehackers`
- developer tool ecosystem: `search-tool dev-ai npm-search`, `npm-package`, `pypi-package`
- AI workflow/model market: `search-tool dev-ai huggingface-models`, `huggingface-spaces`, `replicate-search`, `openrouter-models`
- trends/monitoring: `search-tool trends`, `search-tool rss`
- Product Hunt launch feedback: `search-tool product-hunt`
- open-source reuse / issues: `search-tool github repos`, `code`, `issues`, `repo`
- developer/community feedback: `search-tool community hn-search`, `hn-ask`, `hn-show`, `reddit-search`, `twitter-search`
- Chinese social/content signal: `search-tool community xhs-search`, `xhs-read`, `xhs-comments`, `search-tool wechat sogou`, `wechat weread-url`
- video/content signal: `search-tool video youtube-search`, `youtube-info`, `bilibili-search`, `bilibili-hot`
- MCP platform routes: `search-tool mcp weibo-trends`, `weibo-search`, `douyin-parse`, `linkedin-jobs`

Output must include source links, source type, what the source proves, what it does not prove, and a recommended next action.

If a route returns `raw_truncated: true`, use it only as candidate discovery and verify selected candidates with official/detail routes.

Revenue claims must be labeled as verified revenue, founder-claimed, marketplace-visible, repost/summary, or inferred.
