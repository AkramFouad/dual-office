# Changelog

All notable changes to **`gemini-proof`** are documented in this file.

## [2.0.0] — Integrated Enterprise Edition

### Added
- **`Dual-Office` Execution Mode (`core/references/dual-office-guide.md`):** Unified 4-mode execution ladder (`Lite` -> `Standard` -> `Deep` -> `Dual-Office`) separating Executive implementation from Strict Read-Only Advisory/QA audits.
- **Bundled Native Antigravity Plugin (`plugins/dual-office-governance` v2.4.0):**
  - `dual-office-bootstrap` (greenfield Dual-Office scaffolding)
  - `dual-office-adopt-existing` (safe Brownfield onboarding with Baseline Audit, compatibility `ADR-001`, and non-invasive Ratchet Gate)
  - `dual-office-phase-gate` (3-lens forensic gate audit + optional read-only Codex second opinion)
  - `dual-office-live-ux-audit` (multi-role live browser readiness audit at `1280px` / `768px` / `375px` and `RTL/LTR`)
  - `dual-office-design-contract` (Design-First token lock, `One Primary CTA + Drawers`, Arabic ligature safety, Zero-CDN)
  - `dual-office-model-orchestration` (anti-`429` rules, Golden Conversation Lifecycle, dynamic model discovery / capability-tier fallback with zero hardcoded model names, and Two-Way Next-Step Routing Cards)
  - Conditional workspace rule (`rules/AGENTS.md`) enforcing read-only boundaries and Mandatory Next-Step Routing Cards.
- **Single-Source-of-Truth Sync & Verification (`scripts/`):** Added `sync-dist.ps1` / `sync-dist.sh` and `verify.ps1` / `verify.sh` covering zero-hallucination checks, cross-distribution parity, manifest checks, and temporary end-to-end installer runs.

### Changed
- **Upgraded `playbooks-engineering.md` (v2.0):** Added Fail-Closed RBAC, Privilege Dominance, Tenant/Branch Scope isolation, Zero-Float Precision, Forward-Only/Ratchet DB migrations, multi-role live UI verification, unified deterministic `gate` discipline, and anti-`429` orchestration.
- **Upgraded `craft-standards.md` (v2.0):** Added Design-First monochrome/60-30-10 restraint, Rule of One Primary CTA + Slide-Over Drawers, Arabic/RTL `font-mono` ligature isolation, `>= 52px` shopfloor touch targets, and On-Prem Zero-CDN asset bundling.
- **Expanded `failure-catalog.md` (14 -> 20 Failure Modes):** Added Self-grading blind spot, Model roster hallucination, Trajectory saturation (`429` loop), Handoff ambiguity, Synchronous cleanup throw, and Brownfield migration rewrite.
- **Upgraded `install.ps1` & `install.sh` (v2.0):** Installs both Core (`8 files`) and Plugin (`10 files`) in one run with `-CoreOnly` / `-PluginOnly` switches and off-tree `.gemini-proof-backups/` plugin backups so Antigravity never loads backup directories as phantom plugins.

## [1.0.0] — Initial Release
- Lean core (`GEMINI.md`, `AGENTS.md`, `SKILL.md`), 6 modular reference playbooks, 6-stage loop, `.proof/` Evidence Ledger, 14 failure modes, and 1-command core installers.
