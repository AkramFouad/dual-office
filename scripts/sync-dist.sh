#!/usr/bin/env bash
# Syncs core/references/*.md into all 3 distribution folders with resolved cross-reference paths.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SOURCE_REFS="$REPO_ROOT/core/references"

if [ ! -d "$SOURCE_REFS" ]; then
  echo "Error: Missing canonical references directory: $SOURCE_REFS" >&2
  exit 1
fi

sync_target() {
  local dest_dir="$1"
  local prefix="$2"
  mkdir -p "$dest_dir"

  for existing in "$dest_dir"/*.md; do
    [ -e "$existing" ] || continue
    local base
    base="$(basename "$existing")"
    if [ ! -f "$SOURCE_REFS/$base" ]; then
      rm -f "$existing"
    fi
  done

  for src in "$SOURCE_REFS"/*.md; do
    local base
    base="$(basename "$src")"
    sed "s|{{REF_DIR}}|$prefix|g" "$src" > "$dest_dir/$base"
  done
}

sync_target "$REPO_ROOT/antigravity/global/gemini-proof-references" "~/.gemini/gemini-proof-references/"
sync_target "$REPO_ROOT/antigravity/project/references" "references/"
sync_target "$REPO_ROOT/gemini/gemini-proof/references" "references/"

echo "[OK] Synced canonical references into 3 distribution targets."
