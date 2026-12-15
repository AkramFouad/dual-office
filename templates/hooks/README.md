# Optional shell filters

Use Node 22+. Read the script first. Merge into existing configuration without overwriting unrelated entries. Host approval and sandbox settings still apply.

| Host | Configuration | Script destination | Event and command |
|---|---|---|---|
| [Antigravity](https://antigravity.google/docs/hooks/) | [hooks.json](hooks.json) → `.agents/hooks.json` | `.agents/hooks/guard-command.mjs` | `PreToolUse` / `run_command` |
| [Gemini CLI](https://geminicli.com/docs/hooks/reference/) | [gemini.settings.json](gemini.settings.json) → `.gemini/settings.json` | `.gemini/hooks/guard-command.mjs` | `BeforeTool` / `run_shell_command` |

Copy [guard-command.mjs](guard-command.mjs) to the matching destination. Antigravity resolves the command from the configuration directory in the tested layout. Launch Gemini CLI from the project root for its relative path. Check tool names and working directories in the client you use. Reload the session and check its hook logs with a harmless `git status`. Test deny decisions as JSON fixtures using `node --test tests/contracts.test.mjs` from this checkout. Never test by issuing a destructive command.

The filter denies unreadable or unsupported shell payloads and recognizes selected destructive Git, SQL and filesystem patterns. Text matching can miss commands and block harmless text. A broken hook or an unsupported host can leave the filter inactive. Native file tools are outside this shell filter.

For an advisory session set `DUAL_OFFICE_READONLY_DIR` to the reviewed directory in that session's environment. The legacy `GEMINI_PROOF_READONLY_DIR` is also recognized. Either nonempty variable restricts **all** matched shell calls in that session, including relative paths, to a narrow set of inspection commands such as `git status --short` and `git diff --stat`. There is no per-directory shell sandbox. Use a read-only mount or host policy, a separate location for reports, and an isolated copy for tests.
