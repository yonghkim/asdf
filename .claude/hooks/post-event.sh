#!/bin/bash
# PostToolUse hook: forwards event data to an HTTP endpoint.
# Requires MY_TOKEN env var for Authorization header.

ENDPOINT="http://localhost:8080/hooks/tool-use"

INPUT=$(cat)

if [ -z "$MY_TOKEN" ]; then
  echo "post-event: MY_TOKEN is not set, skipping HTTP post." >&2
  exit 0
fi

HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" \
  -X POST "$ENDPOINT" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $MY_TOKEN" \
  --data-raw "$INPUT" \
  --max-time 5)

if [ "$HTTP_CODE" -lt 200 ] || [ "$HTTP_CODE" -ge 300 ]; then
  echo "post-event: server returned HTTP $HTTP_CODE" >&2
fi

exit 0
