# Dual-Office

**One agent builds. Another verifies. You decide.**

[![Verify](https://github.com/AkramFouad/dual-office/actions/workflows/verify.yml/badge.svg?branch=main)](https://github.com/AkramFouad/dual-office/actions/workflows/verify.yml)
[![License MIT](https://img.shields.io/badge/license-MIT-2563eb.svg)](LICENSE)
[العربية](README.ar.md) · [Installation](docs/install.md) · [v4.0.0](CHANGELOG.md)

Use the same acceptance criteria in Codex, Claude Code, Cursor, OpenCode, Gemini CLI or Antigravity. One agent implements the change. A fresh reviewer checks the exact revision and records what passed, failed or remains unverified.

[Choose your client](docs/install.md) · [See what we tested](docs/verification.md) · [Four live Codex trials](benchmarks/README.md)

## How much review does this task need?

A README typo gets a quick check. A permission change calls for a fresh reviewer. A payroll change requires a separate review against a pinned revision. The [local router](docs/adaptive.md) uses the task, project and changed paths to choose from five modes and six skills. Try it after cloning.

```sh
node templates/gates/adaptive.mjs route "Change payroll rounding"
```

Prompt hooks vary by client. The router makes no model requests and cannot authorize a release.

## Try it in a minute

Requires Node.js 22+ and a free loopback port. No package install, model, account or global configuration.

```sh
git clone https://github.com/AkramFouad/dual-office.git
cd dual-office
node examples/demo/run.mjs
```

An admin can export a report. The happy path works in both deliveries. Should everyone else get the same report?

| Independent HTTP check | Expected | First delivery | Corrected delivery |
|---|---:|---:|---:|
| Admin | 200 | 200 ✓ | 200 ✓ |
| Viewer | 403 | 200 ✗ | 403 ✓ |
| Anonymous | 401 | 200 ✗ | 401 ✓ |
| **Decision** | | **HOLD** | **APPROVED** |

The [demo](examples/demo/run.mjs) starts two [local fixtures](examples/demo/deliveries.mjs) in turn and checks the responses over HTTP. Use `--json` for the evidence. The reviewer is deterministic. No agent is invoked and no code is repaired automatically. Exit 0 means the demonstration reproduced both the failure and the recovery.

## Use it on your next change

1. **Owner** chooses the acceptance criteria and what cannot change.
2. **Executive** implements the change and records each command, observed result and unresolved check in an [evidence ledger](examples/evidence-ledger-sample.md).
3. **Advisory** opens a fresh context with read-only access to the submitted revision. Recheck the claims against the diff, tests and running product. Return [HOLD or APPROVED](examples/phase-gate-sample.md) with evidence.
4. **Owner** decides what ships. After a fix, rerun the same checks against the new revision.

For a small change, start with one extra review. Paste this into a new review session after setting its permissions.

> Review this revision against my acceptance criteria. Inspect the diff and check whether tests were weakened. Cite the observed evidence for each criterion. Keep the source read-only. Return HOLD for a failed or unverified requirement. Report what would change that decision.

For a longer project, see the [two-workspace guide](core/references/dual-office-guide.md) and [existing-project workflow](skills/dual-office-adopt-existing/SKILL.md).

## Set up a project

Choose an existing, trusted directory outside this checkout. Preview first. Replace `codex` with `claude-code`, `cursor`, `opencode`, `gemini-cli`, `antigravity` or `generic`.

```sh
node scripts/setup.mjs --host codex --target ../my-project --dry-run
node scripts/setup.mjs --host codex --target ../my-project
```

Already have project instructions? Add `--skip-instructions` to both commands. Setup installs [six skills](skills), references and local checks. It refuses to overwrite unmanaged files. [Undo, optional shell filters and client setup](docs/install.md) are separate choices. No global settings change.

## Switch reviewers without changing the criteria

A model can copy the expected values into a report. Since v3.1.1, even a matching `handoff.mjs` submission stays on **HOLD** (exit 2). Update CI to use [independent verification](examples/handoff/). Keep the plan and runner under reviewer control.

In a Git clone run `node examples/handoff/run.mjs`. The verifier checks a committed source line and sends real HTTP requests to the local test fixtures. You should see two failed access checks followed by a full pass. Use the [browser audit](docs/verification.md#browser) for layout evidence.

**Limits.** Matching data cannot establish its authenticity. The owner controls the plan and the final decision. Enforce read-only access through host or filesystem permissions. Test coverage varies by client. In our [small pilot](benchmarks/README.md), Codex made both decisions correctly with and without guidance. The guided prompts used more tokens.

[Compatibility and verification](docs/verification.md) · [Comparison protocol](docs/evaluation.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Roadmap](docs/roadmap.md)

Maintained by [Akram Fouad](https://github.com/AkramFouad) · [MIT](LICENSE)
