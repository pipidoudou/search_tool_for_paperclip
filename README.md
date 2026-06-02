# Search Tool For Paperclip

Source-specific search helpers for Paperclip agents. The goal is to make agents choose the right search route for the research intent instead of defaulting to generic web search.

This project is intentionally similar to Agent-Reach in spirit, but focused on Paperclip installation:

- copy helpers into a Paperclip company `tools/` directory
- copy search guidance into `docs/guides/`
- append reusable tool instructions into an agent instructions directory
- keep API keys outside git

## Channels

Available without paid keys:

- Apple App Store search, lookup, reviews RSS, charts, public ASO proxy
- Google Play search, suggestions, app detail, similar apps, charts, reviews
- Chrome Web Store search, detail, public review snippets
- WordPress Plugin search, plugin detail, public review/support snippets
- VS Code Marketplace search and extension metadata
- Shopify / Figma constrained discovery through Exa MCP
- B2B review routes for G2 / Capterra / Trustpilot / TrustRadius through Exa MCP
- Revenue case routes for Starter Story / Indie Hackers through Exa MCP
- NPM package search/detail
- PyPI known-package detail
- Hugging Face model/space search
- Replicate model discovery
- OpenRouter model catalog and pricing
- RSS/Atom reading
- Google Trends through `pytrends`

Optional paid/authenticated routes:

- Product Hunt GraphQL API: `PRODUCT_HUNT_TOKEN`
- Sonar ASO API: `SONAR_API_KEY`
- Exa MCP with paid key if free MCP quota is insufficient

## Install Locally

```bash
git clone https://github.com/pipidoudou/search_tool_for_paperclip.git
cd search_tool_for_paperclip
npm run install:deps
cp .env.example .env
```

Then edit `.env` if you use Product Hunt or Sonar.

## Install Into A Paperclip Company

Set the target company root:

```bash
export PAPERCLIP_COMPANY_ROOT="/path/to/paperclip/companies/<company-id>"
```

Install tools and docs:

```bash
bash scripts/install-to-paperclip.sh "$PAPERCLIP_COMPANY_ROOT"
```

If you want to append the Opportunity Researcher instructions snippet:

```bash
bash scripts/install-to-paperclip.sh "$PAPERCLIP_COMPANY_ROOT" "/path/to/agent/instructions"
```

The installer copies:

- `tools/*` into `$PAPERCLIP_COMPANY_ROOT/tools/search-tool-for-paperclip/`
- a launcher script into `$PAPERCLIP_COMPANY_ROOT/tools/search-tool`
- guide docs into `$PAPERCLIP_COMPANY_ROOT/docs/guides/`
- optional instructions snippet into the provided agent instructions directory

## Runtime Pattern

Paperclip agents should call helpers through the installed launcher:

```bash
"$PAPERCLIP_COMPANY_ROOT/tools/search-tool" chrome search "tab manager" 10
"$PAPERCLIP_COMPANY_ROOT/tools/search-tool" marketplace wordpress-search "booking calendar" 10
"$PAPERCLIP_COMPANY_ROOT/tools/search-tool" research b2b-reviews "email automation" 5
"$PAPERCLIP_COMPANY_ROOT/tools/search-tool" dev-ai npm-search "markdown editor" 10
```

The launcher keeps command routing short while preserving source-specific tools.

## Direct Commands

You can also call scripts directly:

```bash
node tools/chrome-web-store-search.mjs search "tab manager" 10
node tools/marketplace-search.mjs vscode-search "markdown" 10
node tools/research-routes.mjs revenue-cases "chrome extension" 5
node tools/dev-ai-market-search.mjs openrouter-models "vision" 10
python3 tools/app-store-reviews.py search "ai tattoo" 10
```

Google Play requires dependencies in `tools/google-play`:

```bash
npm --prefix tools/google-play install
node tools/google-play/google-play-search.mjs search "recipe app" 10
```

Python helpers need:

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
```

## Evidence Standards

Search output must include:

- search intent
- primary route and fallback route
- source links
- what the source proves
- what it does not prove
- uncertainty and next action

Do not treat:

- popularity as demand
- founder-claimed MRR as verified revenue
- Exa snippets as first-party structured API data
- Chrome Web Store public snippets as complete low-star review coverage
- PyPI package popularity as willingness to pay

## Secrets

Never commit:

- `.env`
- `sonar.env`
- `producthunt.env`
- API keys embedded in `mcporter.json`

Use `.env.example` and `templates/mcporter.example.json` as templates only.

## Smoke Test

```bash
npm run check
npm run smoke
```

`smoke` runs only low-cost/public checks. It does not call paid Sonar/Product Hunt unless keys are present.
