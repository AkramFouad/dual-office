# Project-local installation

Use Node.js 22+ and a trusted, existing project directory outside this distribution. Run these from the distribution root. Substitute your client and path.

```sh
node scripts/setup.mjs --host claude-code --target ../my-project --dry-run
node scripts/setup.mjs --host claude-code --target ../my-project
```

| `--host` | Project instructions | Six skills | Optional `--hooks` file |
|---|---|---|---|
| `codex` | `AGENTS.md` | `.agents/skills` | `.codex/hooks.json` |
| `claude-code` | `CLAUDE.md` | `.claude/skills` | `.claude/settings.json` |
| `cursor` | `.cursor/rules/dual-office.mdc` | `.cursor/skills` | `.cursor/hooks.json` |
| `opencode` | `AGENTS.md` | `.opencode/skills` | `.opencode/plugins/dual-office.js` |
| `gemini-cli` | `GEMINI.md` | `.gemini/skills` | `.gemini/settings.json` |
| `antigravity` | `.agents/rules/dual-office.md` | `.agents/skills` | `.agents/hooks.json` |
| `generic` | `AGENTS.md` | `.dual-office/skills` | None |

- **Existing instructions** — add `--skip-instructions` on first setup and preview. It persists for that profile. Merge the relevant parts of [the rules](../project/AGENTS.md) manually if desired. Refer to `.dual-office/references/`. Avoid copying instructions twice.
- **Use a skill** — reopen the project and ask for `dual-office-phase-gate` by name. Confirm discovery in the client. When using chat or a client without automatic discovery, supply the [skill text](../skills/dual-office-phase-gate/SKILL.md) and sanitized evidence manually. File uploads cannot activate hooks.
- **Two clients** — repeat setup for the other host. Matching files are shared until the last dependent profile is removed. Clients scanning multiple skills directories may see duplicates. For independent review, prefer separate checkouts of the same revision and enforce read-only access on the reviewer side.
- **Shell filters** — rerun with `--hooks` after inspecting the [client configuration](../templates/hooks/README.md). Existing configuration files stop the install. For a manual merge, preview in a disposable folder, review the generated entries and adjust absolute paths for the real target. Manually merged files are outside undo. Never commit machine-specific paths. After moving a project re-run setup to regenerate command paths.
- **Recovery** — preview `node scripts/setup.mjs --host claude-code --target ../my-project --undo --dry-run`. Remove `--dry-run` to apply. To disable hooks, undo the profile and reinstall without hooks. Empty directories can remain. `.dual-office/setup.json` stores profile choices and content hashes. Preserve that file. Modified or missing managed files stop setup and undo. Back up edits and reconcile with the installed originals before retrying. Copy any templates you want to customize to your own directory first. After interruption inspect partial changes before clearing a stale `.dual-office/setup.lock`. Do not run setup in untrusted checkouts or during concurrent changes.

See [coverage by client](verification.md) and [review across clients](../examples/handoff/README.md).

## Upgrade to v4

**Review new events first.** The `--hooks` option now includes [adaptive routing and local review](adaptive.md) where supported. A dry run lists affected paths. Inspect the generated files in a disposable project before applying the upgrade. In a manual installation, copy the full gates directory and update adapter imports together.

Use the new distribution to repeat the project command with the original target and host, first with `--dry-run` and then without it. Existing hook and instruction choices persist. Restart the client to load the updated files. Manual installations require a fresh copy of the guard and verifier, including `review.mjs`. For offline OpenCode 1.18.26 on Windows, confirm `rg --version` works in the client environment. Missing ripgrep prevented skill loading in our isolated test. Keep the relative paths in the [adapter](../adapters/opencode/dual-office.js).

**CI behavior changed.** Matching JSON from `handoff.mjs` now exits 2 on HOLD. Move approval to [trusted independent checks](../examples/handoff/). Do not turn exit 2 into success.

## Separate Antigravity installer

The following commands are for the optional rules and plugin distribution only. Their backup and undo procedures differ from project setup.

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

### Global settings and recovery

Use `project/` for repository instructions and `gemini/dual-office/` for the chat skill. Before enabling an advisory session, set `DUAL_OFFICE_READONLY_DIR` explicitly. This is the only supported environment variable for the advisory shell filter. Enforce read-only permissions separately in the host.

Each install moves previous components into a unique `.dual-office-backups/install-*/previous/` directory inside the target. The most recent completed install can be reversed with `-Undo` or `--undo` on the same target. Repeat to roll back earlier v3 installations. If there was no previous component, undo removes it from active use. Post-install edits remain in `.dual-office-backups/undo-*/previous/`. Empty parent directories and recovery files remain. Protect these backups like the original settings.

If interrupted, inspect the recovery folder printed by the installer. Compare the active files with `previous/` and `incoming/` before restoring individual files. Remove a stale `.installing` lock only after confirming no installer is running and reconciling any partial changes. Avoid concurrent edits.
