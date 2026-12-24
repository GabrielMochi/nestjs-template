#!/bin/sh
# Pre-commit check: rejects files too large for an AI agent to read cheaply.
# Usage: check-file-size.sh <file>...
MAX_TOKENS=5000
BYTES_PER_TOKEN=4

too_large=''

for file in "$@"; do
  # Files nobody writes by hand: lockfiles, snapshots and generated code.
  case "$file" in
    *pnpm-lock.yaml | *.snap | *.generated.* | *.gen.* | generated/* | */generated/*) continue ;;
  esac

  # Skip anything that isn't a regular file, and binary files such as images.
  [ -f "$file" ] && [ ! -L "$file" ] && grep -Iq . "$file" || continue

  bytes=$(wc -c < "$file")

  if [ "$bytes" -gt $((MAX_TOKENS * BYTES_PER_TOKEN)) ]; then
    too_large="$too_large
  $file (~$((bytes / BYTES_PER_TOKEN)) tokens)"
  fi
done

[ -z "$too_large" ] && exit 0

cat >&2 <<EOF
These files are over the limit of $MAX_TOKENS tokens (bytes / $BYTES_PER_TOKEN):
$too_large

Split each one by responsibility, then stage the new files and commit again:

  - Controller: one controller per resource. Move Swagger decorators to a sibling *.swagger.ts
    and business logic to a use case in src/core/application.
  - Use case or service: one use case per file. Move business rules to src/core/domain.
  - Repository or adapter: one per aggregate or external API. Move mapping code to its own file.
  - Test: one spec file per use case or endpoint. Move fixtures and builders to a shared helper.
  - Types, schemas, constants: group them by feature, not in one catch-all file.
  - Markdown: one topic per file, linked from the original.

Name each new file after what it does, not "part2" or "utils", and update the imports.
Do not shrink a file by removing comments, tests or blank lines, do not raise the limit, and do
not use --no-verify. If a file is generated, add its pattern to scripts/check-file-size.sh.
EOF
exit 1
