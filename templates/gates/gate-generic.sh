#!/usr/bin/env bash
# Deterministic generic gate runner template from gemini-proof v2.1
set -euo pipefail

# Configure checks as "Name|Command"
CHECKS=(
  "Status check|git status --short"
  # "Lint|<your-lint-command>"
  # "Tests|<your-test-command>"
  # "Build|<your-build-command>"
)

ROWS=()
for entry in "${CHECKS[@]}"; do
  NAME="${entry%%|*}"
  CMD="${entry#*|}"
  echo ""
  echo "[GATE] Running $NAME: $CMD"
  if eval "$CMD"; then
    ROWS+=("| $NAME | \`$CMD\` | pass |")
  else
    ROWS+=("| $NAME | \`$CMD\` | FAIL |")
    echo ""
    echo "| Check | Command | Status |"
    echo "|---|---|---|"
    printf '%s\n' "${ROWS[@]}"
    exit 1
  fi
done

echo ""
echo "| Check | Command | Status |"
echo "|---|---|---|"
printf '%s\n' "${ROWS[@]}"
