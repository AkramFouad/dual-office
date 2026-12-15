#!/usr/bin/env bash
# Syncs core/references/*.md and optional packs/*.md into all 3 distribution folders with resolved cross-reference paths.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SOURCE_REFS="$REPO_ROOT/core/references"
SOURCE_PACKS="$REPO_ROOT/packs"

if [ ! -d "$SOURCE_REFS" ]; then
  echo "Error: Missing canonical references directory: $SOURCE_REFS" >&2
  exit 1
fi

sync_folder() {
  local src_dir="$1"
  local dest_dir="$2"
  local prefix="$3"
  mkdir -p "$dest_dir"

  for existing in "$dest_dir"/*.md; do
    [ -e "$existing" ] || continue
    local base
    base="$(basename "$existing")"
    if [ ! -f "$src_dir/$base" ]; then
      rm -f "$existing"
    fi
  done

  for src in "$src_dir"/*.md; do
    [ -e "$src" ] || continue
    local base
    base="$(basename "$src")"
    sed "s|{{REF_DIR}}|$prefix|g" "$src" > "$dest_dir/$base"
  done
}

sync_target() {
  local dest_dir="$1"
  local prefix="$2"
  sync_folder "$SOURCE_REFS" "$dest_dir" "$prefix"
  if [ -d "$SOURCE_PACKS" ]; then
    sync_folder "$SOURCE_PACKS" "$dest_dir/packs" "$prefix"
  fi
}

sync_target "$REPO_ROOT/antigravity/global/gemini-proof-references" "~/.gemini/gemini-proof-references/"
sync_target "$REPO_ROOT/antigravity/project/references" "references/"
sync_target "$REPO_ROOT/gemini/gemini-proof/references" "references/"

echo "[OK] Synced canonical references and optional packs into 3 distribution targets."
