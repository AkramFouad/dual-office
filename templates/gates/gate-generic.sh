#!/usr/bin/env bash
# Deterministic generic gate runner template from Dual-Office v4.0.0
set -euo pipefail

# Configure checks as "Name|Command"
CHECKS=(
  # "Lint|<your-lint-command>"
  # "Tests|<your-test-command>"
  # "Build|<your-build-command>"
)

if [ "${#CHECKS[@]}" -eq 0 ]; then
  echo 'NOT VERIFIED: configure required checks first'
  exit 2
fi
ROWS=()
for entry in "${CHECKS[@]}"; do
  NAME="${entry%%|*}"
  CMD="${entry#*|}"
  echo ""
  echo "[GATE] Running $NAME: $CMD"
  if [[ -z "${CMD//[[:space:]]/}" ]]; then echo "NOT VERIFIED: empty check"; exit 2; fi
  if eval "$CMD"; then
    ROWS+=("| $NAME | \`$CMD\` | PASS |")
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
