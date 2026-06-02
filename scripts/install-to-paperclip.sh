#!/usr/bin/env bash
set -euo pipefail

SOURCE_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TARGET_ROOT="${1:-${PAPERCLIP_COMPANY_ROOT:-}}"
AGENT_INSTRUCTIONS_DIR="${2:-}"

if [[ -z "$TARGET_ROOT" ]]; then
  echo "Usage: $0 PAPERCLIP_COMPANY_ROOT [AGENT_INSTRUCTIONS_DIR]" >&2
  exit 2
fi

mkdir -p "$TARGET_ROOT/tools/search-tool-for-paperclip"
mkdir -p "$TARGET_ROOT/docs/guides"

rsync -a --delete \
  --exclude '.git' \
  --exclude '.env' \
  --exclude '*.env' \
  --exclude '.venv' \
  --exclude 'node_modules' \
  "$SOURCE_ROOT/" "$TARGET_ROOT/tools/search-tool-for-paperclip/"

ln -sfn "$TARGET_ROOT/tools/search-tool-for-paperclip/bin/search-tool" "$TARGET_ROOT/tools/search-tool"

cp "$SOURCE_ROOT/docs/search-capability.md" "$TARGET_ROOT/docs/guides/search-tool-for-paperclip.md"

if [[ -n "$AGENT_INSTRUCTIONS_DIR" ]]; then
  mkdir -p "$AGENT_INSTRUCTIONS_DIR"
  cp "$SOURCE_ROOT/docs/agent-instructions-snippet.md" "$AGENT_INSTRUCTIONS_DIR/SEARCH_TOOLS.md"
fi

cat <<EOF
Installed Search Tool For Paperclip.

Tools root:
  $TARGET_ROOT/tools/search-tool-for-paperclip

Launcher:
  $TARGET_ROOT/tools/search-tool

Guide:
  $TARGET_ROOT/docs/guides/search-tool-for-paperclip.md

Next:
  cd "$TARGET_ROOT/tools/search-tool-for-paperclip"
  npm run install:deps
  cp .env.example .env
EOF
