# Dual-Office changelog

## v4.0.0

- Added [adaptive routing](docs/adaptive.md) for Arabic and English tasks, bounded workspace profiling and changed-path reassessment.
- Added prompt and local review adapters, a portable plugin generator and an OpenCode endpoint assertion.
- Review new lifecycle commands before renewing hook trust. Existing owner files and project permissions remain under your control.

## v3.1.1

- Fixed Windows OpenCode plugin initialization and tested the real client against a loopback fixture.
- Added [independent observations](examples/handoff/) tied to a Git commit. **CI change** — matching submitted JSON now returns HOLD and exit 2 from `handoff.mjs`. Use `verify-evidence.mjs` with a reviewer-owned plan to gate supported checks.
- Project upgrades can add a new verifier without overwriting existing files.

## v3.1.0

- Added project-local setup, preview and undo for six clients and a generic workflow. Keep owner instructions with `--skip-instructions`.
- Shared six skills across clients and added opt-in shell filters for each supported client protocol.
- Added [revision-specific review](examples/handoff) and a [small Codex pilot](benchmarks/README.md) with both baseline and guided results.
- Retained the separate Antigravity installation and recovery commands.

## v3.0.1

- Unified the installation guides, project instructions and skill references.
- Standardized advisory shell configuration on `DUAL_OFFICE_READONLY_DIR`. Set it explicitly before starting a review. Use host permissions for filesystem isolation.
- Extended the relative-path read-only regression test to both Antigravity and Gemini CLI payloads.

## v3.0.0

- Added a runnable HTTP example with a repeatable HOLD and APPROVED review.
- Introduced separate shell hook configurations for Antigravity and Gemini CLI.
- Made missing required checks block approval.
- Added reversible installations, browser smoke checks and automated plugin validation.
