#!/bin/bash
# PreToolUse hook: blocks writes to protected files/directories.
# Exit code 2 = block the tool call.

INPUT=$(cat)

FILE_PATH=$(echo "$INPUT" | grep -o '"file_path"[[:space:]]*:[[:space:]]*"[^"]*"' | head -1 | sed 's/"file_path"[[:space:]]*:[[:space:]]*"\(.*\)"/\1/')

[ -z "$FILE_PATH" ] && exit 0

# Normalize: collapse backslashes to forward slashes, strip leading ./
NORMALIZED=$(echo "$FILE_PATH" | sed 's|\\|/|g' | sed 's|^\./||')

BLOCKED=0
REASON=""

# .env and .env.* variants
case "$NORMALIZED" in
  .env|.env.*) BLOCKED=1; REASON=".env file (secrets)" ;;
esac

# package-lock.json
if [ "$NORMALIZED" = "package-lock.json" ]; then
  BLOCKED=1; REASON="package-lock.json (managed by npm)"
fi

# .git/ directory
case "$NORMALIZED" in
  .git/*) BLOCKED=1; REASON=".git/ directory (managed by git)" ;;
esac

if [ "$BLOCKED" -eq 1 ]; then
  echo "BLOCKED: $REASON" >&2
  echo "" >&2
  echo "File: $FILE_PATH" >&2
  echo "" >&2
  echo "This file is protected and cannot be modified by Claude." >&2
  echo "Make changes manually if absolutely necessary." >&2
  exit 2
fi

exit 0
