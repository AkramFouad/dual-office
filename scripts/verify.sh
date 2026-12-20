#!/usr/bin/env bash
# dual-office v4.0.0 Verification Suite (macOS / Linux)
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CORE_REFS="$REPO_ROOT/core/references"
PACKS_DIR="$REPO_ROOT/packs"
TEMPLATES_DIR="$REPO_ROOT/templates"
PLUGIN_ROOT="$REPO_ROOT/plugins/dual-office-governance"

echo "=== Running dual-office v4.0.0 Verification Suite ==="

# 1. Project-specific pattern check
if grep -rnE 'Gemini 3|Gemini 4|Claude [0-9]|Neon|Carbon|Hydrogen|Opus|Sonnet|GPT-[0-9]|Miyar|miyar' "$PLUGIN_ROOT" "$CORE_REFS" "$PACKS_DIR" "$TEMPLATES_DIR"; then
  echo "Error: Forbidden hardcoded model/project reference detected." >&2
  exit 1
fi
echo "[PASS] 1. No matches for the configured model and project patterns."

# 2. Parity check (6 core + 1 pack across 3 distributions)
TMP_EXPECTED="$(mktemp -d)"
cleanup() {
  rm -rf "$TMP_EXPECTED"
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

check_dist "$REPO_ROOT/antigravity/global/dual-office-references" "~/.gemini/dual-office-references/"
check_dist "$REPO_ROOT/project/references" "references/"
check_dist "$REPO_ROOT/gemini/dual-office/references" "references/"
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
DUAL_OFFICE_READONLY_DIR=/tmp/exec-ro sh -c 'printf '\''{"tool_input":{"CommandLine":"rm -rf /tmp/exec-ro/src"}}'\'' | node "'"$TEMPLATES_DIR"'/hooks/guard-command.mjs"' | grep -q '"decision":"deny"'

python_cmd=python3
case "$(uname -s)" in
  MINGW*|MSYS*|CYGWIN*) python_cmd=python ;;
esac
"$python_cmd" -B -c 'import ast,sys,pathlib; ast.parse(pathlib.Path(sys.argv[1]).read_bytes())' "$TEMPLATES_DIR/gates/gate-python.py"
echo "[PASS] 4. Shell filter templates, syntax checks & fixture-based shell tests passed."

# 5. Run the same executable contracts on both platforms.
cd "$REPO_ROOT"
DUAL_OFFICE_TEST_SHELL=bash node --test tests/contracts.test.mjs tests/install.test.mjs tests/review.test.mjs tests/platforms.test.mjs tests/evidence.test.mjs tests/route.test.mjs tests/adaptive.test.mjs
echo "[PASS] 5. Behavioral tests and isolated installations passed."
