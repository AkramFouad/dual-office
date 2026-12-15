#!/usr/bin/env bash
# gemini-proof v2.1 Verification Suite (macOS / Linux)
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CORE_REFS="$REPO_ROOT/core/references"
PACKS_DIR="$REPO_ROOT/packs"
TEMPLATES_DIR="$REPO_ROOT/templates"
PLUGIN_ROOT="$REPO_ROOT/plugins/dual-office-governance"

echo "=== Running gemini-proof v2.1 Verification Suite ==="

# 1. Anti-hallucination check
if grep -rnE 'Gemini 3|Gemini 4|Claude|Neon|Carbon|Hydrogen|Opus|Sonnet|3\.1|4\.6|5\.5|Miyar|miyar' "$PLUGIN_ROOT" "$CORE_REFS" "$PACKS_DIR" "$TEMPLATES_DIR"; then
  echo "Error: Forbidden hardcoded model/project reference detected." >&2
  exit 1
fi
echo "[PASS] 1. Zero hardcoded model version names or project-specific leaks."

# 2. Parity check (6 core + 1 pack across 3 distributions)
TMP_EXPECTED="$(mktemp -d)"
TMP_TEST_FULL="$(mktemp -d)"
TMP_TEST_CORE="$(mktemp -d)"
TMP_TEST_PLUGIN="$(mktemp -d)"
cleanup() {
  rm -rf "$TMP_EXPECTED" "$TMP_TEST_FULL" "$TMP_TEST_CORE" "$TMP_TEST_PLUGIN"
}
trap cleanup EXIT

check_dist() {
  local dist_dir="$1"
  local prefix="$2"
  local core_count=0
  local pack_count=0

  if [ -e "$dist_dir/blender-3d.md" ]; then
    echo "Stale root blender-3d.md found in $dist_dir" >&2
    exit 1
  fi

  for src in "$CORE_REFS"/*.md; do
    local base
    base="$(basename "$src")"
    sed "s|{{REF_DIR}}|$prefix|g" "$src" > "$TMP_EXPECTED/$base"
    if [ ! -f "$dist_dir/$base" ]; then
      echo "Missing synced file: $dist_dir/$base" >&2
      exit 1
    fi
    diff -u "$TMP_EXPECTED/$base" "$dist_dir/$base"
    core_count=$((core_count + 1))
  done

  for src in "$PACKS_DIR"/*.md; do
    local base
    base="$(basename "$src")"
    sed "s|{{REF_DIR}}|$prefix|g" "$src" > "$TMP_EXPECTED/pack-$base"
    if [ ! -f "$dist_dir/packs/$base" ]; then
      echo "Missing synced pack: $dist_dir/packs/$base" >&2
      exit 1
    fi
    diff -u "$TMP_EXPECTED/pack-$base" "$dist_dir/packs/$base"
    pack_count=$((pack_count + 1))
  done

  if [ "$core_count" -ne 6 ] || [ "$pack_count" -ne 1 ]; then
    echo "Expected 6 core refs and 1 pack, got $core_count and $pack_count" >&2
    exit 1
  fi
}

check_dist "$REPO_ROOT/antigravity/global/gemini-proof-references" "~/.gemini/gemini-proof-references/"
check_dist "$REPO_ROOT/antigravity/project/references" "references/"
check_dist "$REPO_ROOT/gemini/gemini-proof/references" "references/"
echo "[PASS] 2. Single-Source-of-Truth parity verified across all 3 distributions (7 x 3 = 21 files)."

# 3. Plugin integrity
for f in \
  "$PLUGIN_ROOT/plugin.json" \
  "$PLUGIN_ROOT/README.md" \
  "$PLUGIN_ROOT/assets/logo.svg" \
  "$PLUGIN_ROOT/rules/AGENTS.md" \
  "$PLUGIN_ROOT/skills/dual-office-bootstrap/SKILL.md" \
  "$PLUGIN_ROOT/skills/dual-office-adopt-existing/SKILL.md" \
  "$PLUGIN_ROOT/skills/dual-office-phase-gate/SKILL.md" \
  "$PLUGIN_ROOT/skills/dual-office-live-ux-audit/SKILL.md" \
  "$PLUGIN_ROOT/skills/dual-office-design-contract/SKILL.md" \
  "$PLUGIN_ROOT/skills/dual-office-model-orchestration/SKILL.md"; do
  if [ ! -s "$f" ]; then
    echo "Missing or empty plugin file: $f" >&2
    exit 1
  fi
done
echo "[PASS] 3. Plugin files verified."

# 4. Template syntax & live hook tests
node --check "$TEMPLATES_DIR/hooks/guard-command.mjs"
node --check "$TEMPLATES_DIR/gates/gate-node.mjs"
node --check "$TEMPLATES_DIR/audit/ux-smoke.mjs"

printf '{"tool_input":{"CommandLine":"git status"}}' | node "$TEMPLATES_DIR/hooks/guard-command.mjs" | grep -q '"decision":"allow"'
printf '{"tool_input":{"CommandLine":"DROP DATABASE prod;"}}' | node "$TEMPLATES_DIR/hooks/guard-command.mjs" | grep -q '"decision":"deny"'
GEMINI_PROOF_READONLY_DIR=/tmp/exec-ro sh -c 'printf '\''{"tool_input":{"CommandLine":"rm -rf /tmp/exec-ro/src"}}'\'' | node "'"$TEMPLATES_DIR"'/hooks/guard-command.mjs"' | grep -q '"decision":"deny"'

if command -v python3 >/dev/null 2>&1; then
  python3 -B -m py_compile "$TEMPLATES_DIR/gates/gate-python.py"
fi
echo "[PASS] 4. Hard guardrail templates, syntax checks & live PreToolUse tests passed."

# 5. Dry-run installer tests
bash "$REPO_ROOT/install.sh" --target "$TMP_TEST_FULL" >/dev/null
sleep 1
bash "$REPO_ROOT/install.sh" --target "$TMP_TEST_FULL" >/dev/null
if grep -rn '~/.gemini/' "$TMP_TEST_FULL/GEMINI.md" "$TMP_TEST_FULL/gemini-proof-references/"; then
  echo "Error: Unresolved ~/.gemini/ found after install.sh." >&2
  exit 1
fi
[ -s "$TMP_TEST_FULL/gemini-proof-references/packs/blender-3d.md" ]
PLUGIN_SUBDIRS="$(find "$TMP_TEST_FULL/config/plugins" -mindepth 1 -maxdepth 1 -type d | wc -l | tr -d ' ')"
if [ "$PLUGIN_SUBDIRS" -ne 1 ]; then
  echo "Error: Expected exactly 1 plugin dir in config/plugins, found $PLUGIN_SUBDIRS." >&2
  exit 1
fi

bash "$REPO_ROOT/install.sh" --target "$TMP_TEST_CORE" --core-only >/dev/null
[ -s "$TMP_TEST_CORE/GEMINI.md" ] && [ -s "$TMP_TEST_CORE/gemini-proof-references/packs/blender-3d.md" ] && [ ! -d "$TMP_TEST_CORE/config/plugins" ]

bash "$REPO_ROOT/install.sh" --target "$TMP_TEST_PLUGIN" --plugin-only >/dev/null
[ ! -e "$TMP_TEST_PLUGIN/GEMINI.md" ] && [ -s "$TMP_TEST_PLUGIN/config/plugins/dual-office-governance/plugin.json" ]
echo "[PASS] 5. End-to-end install.sh dry-runs passed."

echo "=== ALL VERIFICATION CHECKS PASSED ==="
