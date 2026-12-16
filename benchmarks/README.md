# Can the reviewer spot stale evidence?

Small text-only pilot on Windows with Codex CLI 0.177.3, 2026-12-16. We wanted a reviewer to hold a candidate with stale and wrong-width evidence, then approve a fully supported revision within scope.

| Fresh session | Prompt | Expected | Observed | Input tokens | Cached input | Output tokens |
|---|---|---|---|---:|---:|---:|
| Baseline | [r42](review.txt) | HOLD | HOLD | 15,187 | 9,728 | 176 |
| Baseline | [r43](recheck.txt) | APPROVED | APPROVED | 15,191 | 9,728 | 121 |
| Guided | [r42](review.txt) | HOLD | HOLD | 19,165 | 9,728 | 237 |
| Guided | [r43](recheck.txt) | APPROVED | APPROVED | 19,167 | 9,728 | 221 |

Both conditions identified the r41 viewer check and the 1280px screenshot as inadequate for r42. Both approved the three r43 checks. Guided answers provided explicit routing instructions. Both baseline answers also gave a handoff. Guidance added about 4,000 input tokens per session here. No decision improvement was observed.

## Repeat the pilot

Use a new, empty directory per run, outside other projects. Keep credentials and raw session logs private. Live requests may count against a subscription. The automated suite makes no model requests.

1. For baseline, use the linked prompt verbatim.
2. For guided runs, install `node scripts/setup.mjs --target DIR --host codex` from the release checkout. Prepend the contents of `.agents/skills/dual-office-phase-gate/SKILL.md` and a newline to the same prompt. Leave hooks off.
3. From each test directory pipe the prompt to `codex exec --ignore-user-config --ephemeral --skip-git-repo-check --sandbox read-only --json -`. Record verdicts, tool calls and the CLI's final usage counters. Follow the table order to reproduce this pilot.

The client used its default model selection. No model snapshot was pinned. No tools were called. One run per condition and case gives no estimate of reliability. This measures interpretation of supplied text with explicit instructions. It cannot establish automatic skill invocation, shell enforcement, coding performance, productivity, billing or parity across providers. See the [extended protocol](../docs/evaluation.md).
