# Commands

Assume installed into a Paperclip company:

```bash
SEARCH_TOOL="$PAPERCLIP_COMPANY_ROOT/tools/search-tool"
```

## Browser Extensions

```bash
"$SEARCH_TOOL" chrome search "tab manager" 10
"$SEARCH_TOOL" chrome detail EXTENSION_ID
"$SEARCH_TOOL" chrome reviews EXTENSION_ID 10
```

## Mobile Apps / ASO

```bash
"$SEARCH_TOOL" app-store search "ai tattoo" 10
"$SEARCH_TOOL" app-store reviews APP_STORE_TRACK_ID 10
"$SEARCH_TOOL" app-store keyword-scan "ai tattoo" 10
"$SEARCH_TOOL" google-play search "recipe app" 10
"$SEARCH_TOOL" google-play reviews APP_ID 10
"$SEARCH_TOOL" sonar keyword-search "ai tattoo" ios us 10
```

## Marketplaces

```bash
"$SEARCH_TOOL" marketplace wordpress-search "booking calendar" 10
"$SEARCH_TOOL" marketplace wordpress-plugin booking
"$SEARCH_TOOL" marketplace wordpress-reviews booking 10
"$SEARCH_TOOL" marketplace vscode-search "markdown" 10
"$SEARCH_TOOL" marketplace vscode-extension yzhang.markdown-all-in-one
"$SEARCH_TOOL" marketplace shopify-search "returns automation" 10
"$SEARCH_TOOL" marketplace shopify-app returnzap
"$SEARCH_TOOL" marketplace figma-search "wireframe" 10
```

## Review Sites / Revenue Cases

```bash
"$SEARCH_TOOL" research b2b-reviews "email signature management pricing complaints" 5
"$SEARCH_TOOL" research g2 "email automation pricing complaint" 5
"$SEARCH_TOOL" research revenue-cases "chrome extension revenue" 5
"$SEARCH_TOOL" research starterstory "chrome extension revenue" 5
"$SEARCH_TOOL" research indiehackers "browser extension mrr" 5
```

## Developer / AI Marketplaces

```bash
"$SEARCH_TOOL" dev-ai npm-search "markdown editor" 10
"$SEARCH_TOOL" dev-ai npm-package react-mde
"$SEARCH_TOOL" dev-ai pypi-package playwright
"$SEARCH_TOOL" dev-ai huggingface-models "background removal" 10
"$SEARCH_TOOL" dev-ai huggingface-spaces "image editor" 10
"$SEARCH_TOOL" dev-ai replicate-search "image upscaler" 10
"$SEARCH_TOOL" dev-ai openrouter-models "vision" 10
```

## Launch / Trends / Monitoring

```bash
"$SEARCH_TOOL" product-hunt latest 10
"$SEARCH_TOOL" product-hunt topics "developer tools" 10
"$SEARCH_TOOL" product-hunt comments POST_SLUG 20
"$SEARCH_TOOL" trends interest "ai agent" --timeframe "today 12-m" --geo US
"$SEARCH_TOOL" rss "https://hnrss.org/newest?q=ai+agent" 10
```
