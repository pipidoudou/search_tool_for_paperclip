#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SEARCH_TOOL="$ROOT_DIR/bin/search-tool"

echo "node syntax"
npm run check >/dev/null

echo "chrome web store"
"$SEARCH_TOOL" chrome search "tab manager" 1 >/dev/null

echo "app store"
"$SEARCH_TOOL" app-store search "recipe app" 1 >/dev/null

echo "wordpress marketplace"
"$SEARCH_TOOL" marketplace wordpress-search "booking calendar" 1 >/dev/null

echo "vscode marketplace"
"$SEARCH_TOOL" marketplace vscode-search "markdown" 1 >/dev/null

echo "npm registry"
"$SEARCH_TOOL" dev-ai npm-search "markdown editor" 1 >/dev/null

echo "hacker news"
"$SEARCH_TOOL" community hn-search "ai agent" 1 >/dev/null

if command -v gh >/dev/null 2>&1; then
  echo "github"
  "$SEARCH_TOOL" github repos "ai agent" 1 >/dev/null || true
fi

echo "huggingface"
"$SEARCH_TOOL" dev-ai huggingface-models "background removal" 1 >/dev/null

echo "openrouter"
"$SEARCH_TOOL" dev-ai openrouter-models "vision" 1 >/dev/null

echo "rss"
"$SEARCH_TOOL" rss "https://hnrss.org/newest?q=ai+agent" 1 >/dev/null

echo "wechat route"
"$SEARCH_TOOL" wechat weread-url "Paperclip AI" >/dev/null

if command -v yt-dlp >/dev/null 2>&1; then
  echo "youtube"
  timeout 20 "$SEARCH_TOOL" video youtube-search "ai agent" 1 >/dev/null || true
fi

if [[ -n "${PRODUCT_HUNT_TOKEN:-}" || -f "$ROOT_DIR/.env" || -f "$ROOT_DIR/tools/producthunt.env" ]]; then
  echo "product hunt"
  "$SEARCH_TOOL" product-hunt latest 1 >/dev/null || true
fi

if [[ -n "${SONAR_API_KEY:-}" || -f "$ROOT_DIR/.env" || -f "$ROOT_DIR/tools/sonar.env" ]]; then
  echo "sonar"
  "$SEARCH_TOOL" sonar keyword-search "ai tattoo" ios us 1 >/dev/null || true
fi

echo "ok"
