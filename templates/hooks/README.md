# Optional shell filters

Use Node 22+. Read the script first. Merge into existing configuration without overwriting unrelated entries. Host approval and sandbox settings still apply.

## Project setup

From the distribution checkout run `node scripts/setup.mjs --target ../my-project --host codex --hooks --dry-run`. Choose the correct [profile and destination](../../docs/install.md), review the filter, then omit `--dry-run`. JSON commands reference the installed script by absolute path. Use a simple path without shell expansion characters. The OpenCode plugin imports the same policy by relative path.

| Client documentation | Matched event | Filter response |
|---|---|---|
| [Codex](https://learn.chatgpt.com/docs/hooks) | `PreToolUse` for `Bash` | Empty object or `hookSpecificOutput.permissionDecision` deny |
| [Claude Code](https://code.claude.com/docs/en/hooks) | `PreToolUse` for `Bash` | Empty object or explicit deny |
| [Cursor](https://cursor.com/docs/agent/hooks) | `beforeShellExecution` | `permission` allow or deny |
| [OpenCode](https://opencode.ai/docs/plugins/) | `tool.execute.before` for `bash` | Return normally or throw |
| [Antigravity](https://antigravity.google/docs/hooks/) | `PreToolUse` for `run_command` | `decision` allow or deny |
| [Gemini CLI](https://geminicli.com/docs/hooks/reference/) | `BeforeTool` for `run_shell_command` | `decision` allow or deny |

Review client trust settings before use. For Codex, review the project and the hook in `/hooks`. Reload the client, inspect hook logs on a harmless `git status` and verify that native approval prompts still apply. A different tool name or a disabled hook is outside coverage. Test denied inputs as data only with `node --test tests/platforms.test.mjs`. See [actual test coverage](../../docs/verification.md).

## Standalone Google client examples

| Host | Configuration | Script destination | Event and command |
|---|---|---|---|
| [Antigravity](https://antigravity.google/docs/hooks/) | [hooks.json](hooks.json) → `.agents/hooks.json` | `.agents/hooks/guard-command.mjs` | `PreToolUse` / `run_command` |
| [Gemini CLI](https://geminicli.com/docs/hooks/reference/) | [gemini.settings.json](gemini.settings.json) → `.gemini/settings.json` | `.gemini/hooks/guard-command.mjs` | `BeforeTool` / `run_shell_command` |

Copy [guard-command.mjs](guard-command.mjs) to the matching destination. Antigravity resolves the command from the configuration directory in the tested layout. Launch Gemini CLI from the project root for its relative path. Check tool names and working directories in the client you use. Reload the session and check its hook logs with a harmless `git status`. Test deny decisions as JSON fixtures using `node --test tests/contracts.test.mjs` from this checkout. Never test by issuing a destructive command.

The filter denies unreadable or unsupported shell payloads and recognizes selected destructive Git, SQL and filesystem patterns. Text matching can miss commands and block harmless text. A broken hook or an unsupported host can leave the filter inactive. Native file tools are outside this shell filter.

For an advisory session set `DUAL_OFFICE_READONLY_DIR` to the reviewed directory in that session's environment. A nonempty value restricts **all** matched shell calls in that session, including relative paths, to a narrow set of inspection commands such as `git status --short` and `git diff --stat`. There is no per-directory shell sandbox. Use a read-only mount or host policy, a separate location for reports, and an isolated copy for tests.
