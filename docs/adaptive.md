# Adaptive review in v4

Describe the work normally. A prompt hook can add a short mode and relevant skill instructions. It never authorizes an action. An agent still needs the owner's permission to delegate, spend, publish, write Git state or use a model reviewer for this project.

## Inspect the decision

From the distribution root, with Node 22 or newer, try these examples.

```sh
node templates/gates/adaptive.mjs route "Fix a typo in the README"
node templates/gates/adaptive.mjs route "غيّر صلاحيات المستخدم"
node templates/gates/adaptive.mjs route "Change payroll rounding"
```

| Mode | Typical work | Minimum check |
|---|---|---|
| lite | A question or small documentation fix | Respect read-only intent. Check any edit inline |
| standard | A localized behavior change | Focused tests and affected callers |
| deep | A feature spanning data, API and UI | Integration checks, failure cases and an evidence log |
| dual-lite | Permission change | A fresh independent pass on the pinned revision |
| dual-full | Payroll, migrations, destructive work | Separate implementation and review, then a new check after an authorized fix |

The classifier uses Arabic and English patterns with a sample of at most 500 entries, 120 directories and three levels below the root. It inspects names and selected package.json metadata. Size and domain are estimates. Large projects can still get lite edits. A broad edit in a large project can move to deep. A result of `readOnly: false` grants no rights. An explicit restriction always wins.

Pass JSON on stdin to `node templates/gates/adaptive.mjs route` to reassess the same task.

```json
{"task":"Fix a typo in the README","previous":"lite","changed":["src/auth/permissions.ts"]}
```

The result moves to at least dual-lite. Carry the highest mode forward for this task only. No prompt history or session state is saved by the router. A fresh prompt starts a fresh classification. The host must preserve scope across follow-ups and include edits missed by tool hooks. Avoid shell interpolation of task text.

## Automatic coverage

- [Project setup](install.md) with `--hooks` adds prompt, selected file edit, completion and shell handlers for Codex, Claude Code and Gemini CLI. Review each command before trusting it. Edit hooks raise a risk floor only for recognized payloads. Shell writes can bypass path detection.
- OpenCode injects a synthetic text part on user messages and filters shell calls. Ask the agent to follow its installed completion rules. The loopback test checks that the context reaches the model endpoint.
- Antigravity uses its native shell filter. On clients supporting Agent Plugins 1.1.0, generate the optional companion with `node scripts/portable.mjs ../dual-office-router`. Inspect the new folder and validate with `agy plugin validate --strict ../dual-office-router` before installing it as a local plugin. It adds prompt routing, path reassessment and a silent local completion check. A validator pass alone does not prove activation.
- Cursor uses its project rule and shell filter. Generic clients use instructions. Text-only chat requires supplying context manually. No hook creates a separate model session.

## Local reviewer

Use a trusted copy of the distribution outside the builder's writable area. Run the following against the **root** of the review checkout. Use a fresh, restricted checkout of the intended commit. The plan path is derived from its canonical location.

```sh
node templates/gates/adaptive.mjs plan-path ../review-checkout
node templates/gates/adaptive.mjs review ../review-checkout
```

The first command prints a path under the reviewer's home directory. The reviewer creates its parent directory and saves an independently defined plan there. Replace the revision with the full approved commit ID. This example checks only the first line.

```json
{"revision":"FULL_COMMIT_ID","criteria":[{"criterion":"Project heading","type":"line","path":"README.md","line":1,"expected":"# Dual-Office"}]}
```

The second command launches a separate local verifier. It checks committed blobs and returns APPROVED (0) only for the measured criteria, HOLD (1) for a mismatch, or HOLD (2) for missing, stale or unverifiable inputs. The automatic check supports line and SHA-256 criteria. Use the [direct verifier](../examples/handoff/) for a reviewer-controlled HTTP fixture. Completion hooks check for a plan, remain quiet when absent and never block the host or authorize release. Require the review command's exit code in a delivery gate. A pinned pass says nothing about uncommitted changes.

Each run has a 12-second verifier timeout. No automatic model calls, retry prompts, project scripts or fixes. After one authorized repair, the reviewer must check the new pin with the same criteria. Escalate any remaining gap to the owner. Keep write access to the verifier, plan and checkout separate. A process boundary on a shared account cannot enforce that separation by itself.
