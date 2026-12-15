# Changelog

All notable changes to **Dual-Office** (formerly gemini-proof) are documented in this file.

## Dual-Office v3.0.0

One agent builds. Another verifies. You decide.

The project formerly known as gemini-proof now ships a runnable HTTP review. With Node.js 22+, run `node examples/demo/run.mjs` from the extracted source. The same three checks hold a faulty export and approve the corrected fixture. Add `--json` for structured evidence.

- Separate Antigravity and Gemini CLI shell configurations, with rejection of malformed command payloads.
- Missing required checks stop delivery with exit 2. A failed check exits 1.
- Windows and Bash installers share one implementation and support undo. Previous rules, references and plugins are preserved.
- Browser tests exercise Arabic RTL pages at three widths and cover broken and unreachable pages.

**Upgrading** — The installer now requires Node.js 22+. Project templates moved to `project/`. Revisit existing hook paths and read-only settings. The advisory filter restricts the entire shell session when enabled. Enforce filesystem isolation in your host.

The demo uses local services. The included checks do not certify live AI sessions, marketplace availability or production security. See the installation and verification guides under `docs/`.

## [2.1.1]

- Addressed the Windows pipe BOM regression in the shell hook.

## [2.1.0] — Hard Guardrails, CLI Parity & Modular Packs

### Added
- **Cross-OS GitHub Actions CI (`.github/workflows/verify.yml`) & `.gitattributes`:** Automated `windows-latest` (`verify.ps1`) and `ubuntu-latest` (`verify.sh`) verification on every push and PR, plus clean LF/CRLF normalization.
- **Ready-to-Drop Hard Guardrail Templates (`templates/`):**
  - `templates/hooks/hooks.json` + `templates/hooks/guard-command.mjs`: Cross-platform `PreToolUse` command blocker for destructive DB/Git/filesystem commands and `GEMINI_PROOF_READONLY_DIR` protection.
  - `templates/gates/`: Deterministic fail-fast gate runners for Node/pnpm (`gate-node.mjs`), Python (`gate-python.py`), Bash (`gate-generic.sh`), and PowerShell (`gate-generic.ps1`).
  - `templates/audit/ux-smoke.mjs`: Standalone headless Playwright multi-viewport (`1280px` / `768px` / `375px`) UX & console/HTTP/overflow auditor for `Gemini CLI` and CI.
- **30-Second Mode Triage Matrix & `Dual-Office Lite` (`core/references/dual-office-guide.md`):** Prevents over-engineering on small tasks and offers a lightweight single-pass Read-Only gate for medium apps.
- **Optional Domain Packs (`packs/`):** Separated `blender-3d.md` into `packs/blender-3d.md` so the 6 core references remain 100% general software engineering.

### Changed
- **Upgraded `craft-standards.md` (v2.1):** Enforces existing project Design Systems first (`Priority 0`) and separates **Preset A (`Calm Precision`)** from **Preset B (`Expressive / Consumer / Editorial`)**.
- **Upgraded `dual-office-governance` Plugin to `v2.5.0`:** Integrated `templates/` references across `bootstrap`, `adopt-existing`, and `live-ux-audit` skills (including Playwright CLI fallback).
- **Upgraded Installers, Sync & Verification Scripts:** Recursively syncs/installs `packs/*.md`, verifies `node --check`, tests live `guard-command.mjs` stdin/stdout allow/deny rules, checks `gate-python.py` compilation when Python is installed, and runs all installer dry-runs.

## [2.0.0] — Integrated Enterprise Edition
- Unified 4-mode execution ladder (`Lite` -> `Standard` -> `Deep` -> `Dual-Office`), bundled `dual-office-governance` plugin (`v2.4.0`), Single-Source-of-Truth references + sync scripts, 20-mode Failure Catalog, dynamic capability-tier model routing, and Two-Way Next-Step Routing Cards.

## [1.0.0] — Initial Release
- Lean core (`GEMINI.md`, `AGENTS.md`, `SKILL.md`), 6 modular reference playbooks, 6-stage loop, `.proof/` Evidence Ledger, 14 failure modes, and 1-command core installers.
