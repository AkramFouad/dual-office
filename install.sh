#!/usr/bin/env bash
# gemini-proof v2.1 (Enterprise Edition) - Global Installer for Antigravity & Gemini CLI (macOS / Linux)
# Authored & Maintained by AKRAM-FOUAD

set -euo pipefail

TARGET_DIR="$HOME/.gemini"
CORE_ONLY=false
PLUGIN_ONLY=false

while [ $# -gt 0 ]; do
  case "$1" in
    --core-only)
      CORE_ONLY=true
      shift
      ;;
    --plugin-only)
      PLUGIN_ONLY=true
      shift
      ;;
    --target)
      if [ $# -lt 2 ]; then
        echo "Error: --target requires a directory argument." >&2
        exit 1
      fi
      TARGET_DIR="$2"
      shift 2
      ;;
    -h|--help)
      echo "Usage: ./install.sh [--target <dir> | <dir>] [--core-only | --plugin-only]"
      exit 0
      ;;
    *)
      TARGET_DIR="$1"
      shift
      ;;
  esac
done

if [ "$CORE_ONLY" = true ] && [ "$PLUGIN_ONLY" = true ]; then
  echo "Error: Cannot specify both --core-only and --plugin-only." >&2
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
STAMP="$(date +%Y%m%d-%H%M%S)"

echo ""
echo "=============================================================="
echo "   gemini-proof v2.1 (Enterprise Edition) | By AKRAM-FOUAD"
echo "   Evidence-First Execution + Dual-Office Governance Plugin"
echo "=============================================================="
echo ""

mkdir -p "$TARGET_DIR"

if [ "$PLUGIN_ONLY" = false ]; then
  SOURCE_DIR="$SCRIPT_DIR/antigravity/global"
  SOURCE_REFS="$SOURCE_DIR/gemini-proof-references"
  TARGET_GEMINI="$TARGET_DIR/GEMINI.md"
  TARGET_REFS="$TARGET_DIR/gemini-proof-references"

  if [ ! -d "$SOURCE_DIR" ] || [ ! -d "$SOURCE_REFS" ]; then
    echo "Error: Missing source folder: $SOURCE_DIR" >&2
    exit 1
  fi

  if [ -f "$TARGET_GEMINI" ]; then
    BACKUP_PATH="$TARGET_DIR/GEMINI.md.backup-$STAMP"
    cp "$TARGET_GEMINI" "$BACKUP_PATH"
    echo "[BACKUP] Saved previous GEMINI.md -> $BACKUP_PATH"
  fi

  rm -rf "$TARGET_REFS"
  cp -R "$SOURCE_REFS" "$TARGET_REFS"

  ABS_REF_PREFIX="$TARGET_REFS/"
  sed -e "s|~/.gemini/gemini-proof-references/|$ABS_REF_PREFIX|g" \
      -e "s|~/.gemini/GEMINI.md|$TARGET_GEMINI|g" \
      "$SOURCE_DIR/GEMINI.md" > "$TARGET_GEMINI"

  find "$TARGET_REFS" -type f -name '*.md' | while IFS= read -r f; do
    sed -i.bak "s|~/.gemini/gemini-proof-references/|$ABS_REF_PREFIX|g" "$f" && rm -f "$f.bak"
  done

  REQUIRED_CORE=(
    "$TARGET_GEMINI"
    "$TARGET_REFS/playbooks-engineering.md"
    "$TARGET_REFS/playbooks-analysis.md"
    "$TARGET_REFS/craft-standards.md"
    "$TARGET_REFS/toolbox-and-github.md"
    "$TARGET_REFS/failure-catalog.md"
    "$TARGET_REFS/dual-office-guide.md"
    "$TARGET_REFS/packs/blender-3d.md"
  )

  for f in "${REQUIRED_CORE[@]}"; do
    if [ ! -s "$f" ]; then
      echo "Error: Core verification failed for $f" >&2
      exit 1
    fi
  done

  echo "[OK] Installed gemini-proof v2.1 Core (8 files verified)"
  echo "     Core:       $TARGET_GEMINI"
  echo "     References: $TARGET_REFS (6 core + packs/)"
fi

if [ "$CORE_ONLY" = false ]; then
  PLUGIN_NAME="dual-office-governance"
  SOURCE_PLUGIN="$SCRIPT_DIR/plugins/$PLUGIN_NAME"
  PLUGINS_ROOT="$TARGET_DIR/config/plugins"
  TARGET_PLUGIN="$PLUGINS_ROOT/$PLUGIN_NAME"

  if [ ! -d "$SOURCE_PLUGIN" ]; then
    echo "Error: Missing plugin source folder: $SOURCE_PLUGIN" >&2
    exit 1
  fi

  mkdir -p "$PLUGINS_ROOT"

  # Backup outside config/plugins/ so Antigravity never loads a backup folder as a plugin
  if [ -d "$TARGET_PLUGIN" ]; then
    BACKUP_ROOT="$TARGET_DIR/.gemini-proof-backups"
    mkdir -p "$BACKUP_ROOT"
    PLUGIN_BACKUP="$BACKUP_ROOT/$PLUGIN_NAME-$STAMP"
    cp -R "$TARGET_PLUGIN" "$PLUGIN_BACKUP"
    rm -rf "$TARGET_PLUGIN"
    echo "[BACKUP] Saved previous plugin -> $PLUGIN_BACKUP"
  fi

  cp -R "$SOURCE_PLUGIN" "$TARGET_PLUGIN"

  REQUIRED_PLUGIN=(
    "$TARGET_PLUGIN/plugin.json"
    "$TARGET_PLUGIN/README.md"
    "$TARGET_PLUGIN/assets/logo.svg"
    "$TARGET_PLUGIN/rules/AGENTS.md"
    "$TARGET_PLUGIN/skills/dual-office-bootstrap/SKILL.md"
    "$TARGET_PLUGIN/skills/dual-office-adopt-existing/SKILL.md"
    "$TARGET_PLUGIN/skills/dual-office-phase-gate/SKILL.md"
    "$TARGET_PLUGIN/skills/dual-office-live-ux-audit/SKILL.md"
    "$TARGET_PLUGIN/skills/dual-office-design-contract/SKILL.md"
    "$TARGET_PLUGIN/skills/dual-office-model-orchestration/SKILL.md"
  )

  for f in "${REQUIRED_PLUGIN[@]}"; do
    if [ ! -s "$f" ]; then
      echo "Error: Plugin verification failed for $f" >&2
      exit 1
    fi
  done

  echo "[OK] Installed plugin dual-office-governance (10 files verified)"
  echo "     Plugin:     $TARGET_PLUGIN"
fi

echo ""
echo "Next step: Open a new conversation in Antigravity or Gemini CLI."
echo ""
