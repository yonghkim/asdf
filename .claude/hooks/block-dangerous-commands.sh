#!/bin/bash
# Reads the Bash tool input from stdin (JSON) and blocks dangerous command patterns.
# Exit code 2 = block the tool call and show the message.

INPUT=$(cat)

# Extract "command" value without jq dependency
COMMAND=$(echo "$INPUT" | sed -n 's/.*"command"[[:space:]]*:[[:space:]]*"\(.*\)".*/\1/p' | head -1)

# Fallback: if sed didn't capture (multiline/escaped), grep raw input
if [ -z "$COMMAND" ]; then
  COMMAND="$INPUT"
fi

BLOCKED=0
REASON=""

check() {
  local pattern="$1"
  local label="$2"
  if echo "$COMMAND" | grep -iE "$pattern" > /dev/null 2>&1; then
    BLOCKED=1
    REASON="$label"
  fi
}

check 'rm[[:space:]]+-[a-zA-Z]*r[a-zA-Z]*[[:space:]]+-[a-zA-Z]*f|rm[[:space:]]+-[a-zA-Z]*f[a-zA-Z]*[[:space:]]+-[a-zA-Z]*r|rm[[:space:]]+-rf|rm[[:space:]]+--recursive' \
      'rm -rf (recursive force delete)'

check 'git[[:space:]]+push[[:space:]]+.*--force|git[[:space:]]+push[[:space:]]+-f([[:space:]]|$)' \
      'git push --force'

check 'DROP[[:space:]]+TABLE|DROP[[:space:]]+DATABASE|TRUNCATE[[:space:]]+TABLE' \
      'Destructive SQL (DROP TABLE / DROP DATABASE / TRUNCATE)'

check 'dd[[:space:]]+if=' \
      'dd if= (raw disk write)'

check 'chmod[[:space:]]+-R[[:space:]]+777|chmod[[:space:]]+777[[:space:]]+-R' \
      'chmod -R 777'

check 'curl[[:space:]]+.*\|[[:space:]]*(ba)?sh|wget[[:space:]]+.*\|[[:space:]]*(ba)?sh' \
      'Pipe URL to shell (curl/wget | sh)'

check '>[[:space:]]*/dev/sd[a-z]|>[[:space:]]*/dev/nvme' \
      'Write to raw block device'

check 'shutdown[[:space:]]+.*now|reboot[[:space:]]+now|init[[:space:]]+0[^0-9]|init[[:space:]]+6[^0-9]' \
      'System shutdown / reboot'

if [ "$BLOCKED" -eq 1 ]; then
  echo "BLOCKED: $REASON" >&2
  echo "" >&2
  echo "Command: $COMMAND" >&2
  echo "" >&2
  echo "This command matches a dangerous pattern and has been blocked by the pre-tool hook." >&2
  echo "If you intentionally want to run this, execute it manually in your terminal." >&2
  exit 2
fi

exit 0
