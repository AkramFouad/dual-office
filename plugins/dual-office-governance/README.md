# Dual-Office Engineering OS (`dual-office-governance` v2.4)

The official Antigravity Dual-Office Governance plugin bundled with **`gemini-proof v2.0` (Enterprise Edition)**. Combines `gemini-proof` execution discipline in the **Executive Office** (`<project>/`) with an independent **Advisory & QA Office** (`<project>-advisory-office/`) for both **brand-new projects** and **existing/live brownfield repositories**, with **Mandatory Two-Way Next-Step Routing Cards** so neither office ever leaves the user guessing which conversation, mode, or prompt comes next.

## Included Skills (`6` Modular Progressive Skills)
1. **`dual-office-bootstrap`**: Scaffolds any **new** project into an Executive workspace (`<project>/`) + an independent Read-Only Advisory/QA workspace (`<project>-advisory-office/`), with lean `AGENTS.md`, `CHARTER.md`, `DECISIONS_LOG.md`, unified `gate`, and `PreToolUse` command guard.
2. **`dual-office-adopt-existing`**: Safely onboards an **existing, mature, or already-released codebase** onto Dual-Office governance (read-only baseline audit, backwards-compatibility `ADR-001`, non-invasive Ratchet `gate`, branch isolation, and routing into New Feature / Resume Work / Bugfix-Refactor / UI Upgrade tracks).
3. **`dual-office-phase-gate`**: Forensic 3-lens Phase Gate, Feature Gate, & `HOLD` Re-Verification protocol (`DB & Domain`, `Security & Architecture`, `QA & Real-Test Authenticity` + optional read-only `Codex` second opinion).
4. **`dual-office-live-ux-audit`**: Live Browser End-to-End Product & UX Readiness audit across user roles, viewports (`1280px`, `768px`, `375px`), and locales (`RTL/LTR`), preventing "90% backend / 30% UI" blind spots.
5. **`dual-office-design-contract`**: Locks an explicit Visual Design System Contract (`research/design-system-reference.md` + archived visual reference + `ADR`) before UI waves.
6. **`dual-office-model-orchestration`**: Anti-`429` multi-model routing playbook (dynamic `/swarm` lookup when active, capability-tier fallback outside `/swarm`, `flash` lenses, `/teamwork [skip-interview]` vs non-teamwork live browser chats, balanced-tier quota spillover, bounded `Codex CLI` delegation with `--output-last-message`) and Golden Conversation Lifecycle.

## Quick Start
- **New Project:** Prompt `Use dual-office-bootstrap to initialize a Dual-Office Engineering OS setup for this project.`
- **Existing / Released Project:** Prompt `Use dual-office-adopt-existing to inspect this existing codebase, create the Read-Only Advisory baseline audit, install non-invasive guardrails, and plan my next feature/fix/upgrade.`
