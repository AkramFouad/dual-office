# Installation, upgrade and recovery

Use Node.js 22 or newer. Keep this checkout outside the target. For a single project, merge [project/AGENTS.md](../project/AGENTS.md) and [references](../project/references/) manually. Preserve existing instructions and resolve filename conflicts. Grant only the permissions each role needs.

## Test in a separate directory

| Operation | PowerShell | Bash |
|---|---|---|
| Trial | `.\install.ps1 -TargetDir .\.proof\trial` | `bash install.sh --target .proof/trial` |
| Restore trial | `.\install.ps1 -TargetDir .\.proof\trial -Undo` | `bash install.sh --target .proof/trial --undo` |
| Only rules | add `-CoreOnly` | add `--core-only` |
| Only plugin | add `-PluginOnly` | add `--plugin-only` |

Inspect the trial before changing any shared settings. For a global install omit the target argument. This replaces the selected components in `~/.gemini`. Review existing customizations first.

- Core replaces `GEMINI.md` and `dual-office-references/`. Paths are rendered for the selected target.
- Plugin replaces `config/plugins/dual-office-governance/`. Check your client's plugin support and permissions before enabling it.
- Hooks, test gates, browser dependencies and project files are separate opt-ins. See [shell setup](../templates/hooks/README.md).
- To provide context in a chat, use [SKILL.md](../gemini/dual-office/SKILL.md) and only the necessary reference files. File upload cannot enable local tools.

## From gemini-proof v2

Update the existing remote to `https://github.com/AkramFouad/dual-office.git`. Project instructions moved from `antigravity/project/` to `project/`. The skill moved from `gemini/gemini-proof/` to `gemini/dual-office/`. Update custom paths and review the changed shell restrictions before upgrading. Keep the old `gemini-proof-references/` and old backups until you have reconciled customizations. V3 leaves them untouched.

Each install moves previous components into a unique `.dual-office-backups/install-*/previous/` directory inside the target. The most recent completed install can be reversed with `-Undo` or `--undo` on the same target. Repeat to roll back earlier v3 installations. If there was no previous component, undo removes it from active use. Post-install edits remain in `.dual-office-backups/undo-*/previous/`. Empty parent directories and recovery files remain. Protect these backups like the original settings.

If interrupted, inspect the recovery folder printed by the installer. Compare the active files with `previous/` and `incoming/` before restoring individual files. Remove a stale `.installing` lock only after confirming no installer is running and reconciling any partial changes. Avoid concurrent edits.
