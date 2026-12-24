#!/bin/sh
# PostToolUse hook: formats and lints the file Claude just edited.
# Silent on success. Exit code 2 sends the remaining lint problems back to Claude.
file=$(jq -r '.tool_input.file_path // empty')
cd "$CLAUDE_PROJECT_DIR" || exit 0

case "$file" in
  "$CLAUDE_PROJECT_DIR"/node_modules/* | "$CLAUDE_PROJECT_DIR"/dist/*) exit 0 ;;
  "$CLAUDE_PROJECT_DIR"/*.ts | "$CLAUDE_PROJECT_DIR"/*.mjs) lint=1 ;;
  "$CLAUDE_PROJECT_DIR"/*.json | "$CLAUDE_PROJECT_DIR"/*.jsonc) lint=0 ;;
  *) exit 0 ;;
esac
[ -f "$file" ] && [ -x node_modules/.bin/oxfmt ] || exit 0

# Format first: some lint rules depend on how the formatter splits lines.
node_modules/.bin/oxfmt --write "$file" >/dev/null 2>&1

if [ "$lint" = 1 ]; then
  # Same flags as the "lint" script in package.json and lefthook.yml.
  problems=$(node_modules/.bin/oxlint --fix --format=unix --type-aware \
    --node-plugin --vitest-plugin --promise-plugin "$file" 2>&1) || failed=1

  # Tidy up whatever the lint fixes changed.
  node_modules/.bin/oxfmt --write "$file" >/dev/null 2>&1
fi

if [ "$failed" = 1 ]; then
  echo "$problems" >&2
  exit 2
fi
