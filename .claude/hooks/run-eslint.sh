#!/bin/bash
# PostToolUse hook: runs ESLint on edited JS/TS files.
# Outputs nothing on success; prints lint errors to stdout so Claude sees them.
# Exit 0 always — linting is advisory, not a blocker.

INPUT=$(cat)

# Extract file_path from tool_input JSON (no jq dependency)
FILE_PATH=$(echo "$INPUT" | grep -o '"file_path"[[:space:]]*:[[:space:]]*"[^"]*"' | head -1 | sed 's/"file_path"[[:space:]]*:[[:space:]]*"\(.*\)"/\1/')

# Skip if no file path found
[ -z "$FILE_PATH" ] && exit 0

# Only process JS/TS files
case "$FILE_PATH" in
  *.js|*.jsx|*.ts|*.tsx|*.mjs|*.cjs) ;;
  *) exit 0 ;;
esac

# Skip if file doesn't exist
[ -f "$FILE_PATH" ] || exit 0

# Resolve ESLint binary: prefer local, fall back to global
if [ -x "./node_modules/.bin/eslint" ]; then
  ESLINT="./node_modules/.bin/eslint"
elif command -v eslint > /dev/null 2>&1; then
  ESLINT="eslint"
else
  # ESLint not installed — skip silently
  exit 0
fi

# Run ESLint with project config; capture output
RESULT=$("$ESLINT" "$FILE_PATH" 2>&1)
EXIT_CODE=$?

# Exit 0 = no errors/warnings → stay silent
[ $EXIT_CODE -eq 0 ] && exit 0

# Errors found → print feedback for Claude
echo "ESLint found issues in: $FILE_PATH"
echo ""
echo "$RESULT"

exit 0
