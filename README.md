# Dual-Office

**One agent builds. Another verifies. You decide.**

[![Verify](https://github.com/AkramFouad/dual-office/actions/workflows/verify.yml/badge.svg?branch=main)](https://github.com/AkramFouad/dual-office/actions/workflows/verify.yml)
[![License MIT](https://img.shields.io/badge/license-MIT-2563eb.svg)](LICENSE)
[العربية](README.ar.md) · [Upgrade from gemini-proof](docs/install.md) · [v3.0.0](CHANGELOG.md)

A workflow and a small set of tools for reviewing AI-assisted code. Give a fresh reviewer the acceptance criteria, the change and a way to reproduce the result. Keep the decision on hold when evidence is missing.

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

For a longer project, see the [two-workspace guide](core/references/dual-office-guide.md) and [existing-project workflow](plugins/dual-office-governance/skills/dual-office-adopt-existing/SKILL.md).

## Choose the smallest setup

| Need | Start here |
|---|---|
| One repository | Merge [AGENTS.md](project/AGENTS.md) and [references](project/references) with your existing instructions |
| Repeatable pass/fail decisions | Adapt [review.mjs](templates/gates/review.mjs) and the [gate templates](templates/gates) |
| Antigravity or Gemini CLI shell checks | Follow [host-specific setup](templates/hooks/README.md) |
| Browser evidence | [Playwright smoke test](docs/verification.md#browser) at 375, 768 and 1280 px |
| Antigravity skills or global GEMINI.md | [Isolated trial, install and undo](docs/install.md) |

**Limits.** The installer copies rules and skills. It does not activate hooks, grant permissions or start agents. Shell filters inspect selected commands. Enforce read-only review with host or filesystem permissions. A passing check covers only the stated criterion.

[Compatibility and verification](docs/verification.md) · [Comparison protocol](docs/evaluation.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Roadmap](docs/roadmap.md)

Maintained by [Akram Fouad](https://github.com/AkramFouad) · [MIT](LICENSE)
