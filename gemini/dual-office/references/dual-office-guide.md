# Dual-Office Review Guide

> Part of **dual-office v3.0** (formerly gemini-proof) by AKRAM-FOUAD

Use **Dual-Office Mode** when project complexity or risk means single-agent self-grading would leave dangerous blind spots. Do NOT over-engineer small tasks — triage first using the table below.

> **Antigravity Plugin Integration:** When installed globally in Antigravity, the bundled `dual-office-governance` plugin (`v3.0.0`) provides 6 progressive skills (`dual-office-bootstrap`, `dual-office-adopt-existing`, `dual-office-phase-gate`, `dual-office-live-ux-audit`, `dual-office-design-contract`, `dual-office-model-orchestration`) plus conditional enforcement rules.

---

## 0. 30-Second Mode Triage Matrix (Avoid Over-Engineering)

| Task / Project Profile | Recommended Mode | Overhead & Guardrails |
|---|---|---|
| Typo, 1–2 file tweak, quick CLI check | **`Lite`** | Inline verification; zero `.proof/` files |
| Single-feature task in 1 domain (no schema/auth redesign) | **`Standard`** | 6-stage loop + `.proof/EVIDENCE.md` |
| Multi-file single-repo build (1–2 weeks) | **`Deep`** | `.proof/` + `templates/gates/*` + checkpoints |
| Medium app needing extra safety without 2 folders | **`Dual-Office Lite`** | Build in `Deep` + `templates/gates/*` -> open **1 fresh Read-Only chat** (`Single-Pass Gate`: `git diff` + `templates/audit/ux-smoke.mjs`) |
| Multi-phase enterprise system, financial/security core, or live `Brownfield` revival | **`Full Dual-Office`** | Separated `<project>/` + `<project>-advisory-office/` (`CHARTER.md`, `DECISIONS_LOG.md`, 3-lens forensic gates, live browser audit, Routing Cards) |

---

## 1. Two-Office Separation of Powers (`Full Dual-Office`)

| Workspace | Role | Write Boundary | Source of Truth |
|---|---|---|---|
| **Executive Office** (`<project>/`) | Plans, writes code, writes migrations, runs `gate`, commits clean checkpoints | Full read/write inside `<project>/` | `dual-office` 6-stage loop + `AGENTS.md` + `docs/handoffs/` |
| **Advisory & QA Office** (`<project>-advisory-office/`) | Audits architecture, security, DB, real tests, and live UI; issues `HOLD` / `APPROVED` | **`STRICT READ-ONLY`** on `<project>/`; writes reports/ADRs inside `<project>-advisory-office/` only | `CHARTER.md`, `DECISIONS_LOG.md`, `reviews/`, `research/` |

## 2. Greenfield vs. Brownfield Onboarding

- **New Project (`Bootstrap`):** Initialize `<project>/` with lean `AGENTS.md`, deterministic unified `gate` (`templates/gates/`), `PreToolUse` command guard (`templates/hooks/`), and `docs/handoffs/`. Initialize `<project>-advisory-office/` with `CHARTER.md`, `DECISIONS_LOG.md`, `reviews/`, and `research/`.
- **Existing / Released Project (`Adopt Existing`):**
  1. Run a read-only **Baseline Audit** in the Advisory Office (`reviews/baseline-audit.md`) mapping live functionality, schema, tests, and risks.
  2. Record backwards-compatibility rules in `ADR-001` (`DECISIONS_LOG.md`) before changing any code.
  3. Install a non-invasive **Ratchet Gate** in `<project>/` that freezes existing migration SHAs (forward-only migrations only) and never weakens passing tests.
  4. Route work on an isolated branch into the matching track: `New Feature`, `Resume Unfinished Work`, `Bugfix / Refactor`, or `UI/UX Modernization`.

## 3. Checks and platform limits

Use the adaptable templates from `templates/` in the `dual-office` repository:
- **Deterministic Gates (`templates/gates/`):** `gate-node.mjs`, `gate-python.py`, `gate-generic.sh`, `gate-generic.ps1`.
- **Shell filters:** Use the matching Antigravity or Gemini CLI configuration from `templates/hooks/`. A command filter can miss writes. With `DUAL_OFFICE_READONLY_DIR` (legacy `GEMINI_PROOF_READONLY_DIR`) set, it restricts the whole shell session to basic Git inspection. Require host read-only permissions for the review workspace. Run builds or tests in an isolated copy and write reports outside the reviewed tree.
- **Evidence:** Require observations for every acceptance criterion. An unavailable observation or a gate exit of 2 means `NOT VERIFIED` and blocks approval. The human owner decides whether to release.
- **Live UX Smoke Auditor (`templates/audit/ux-smoke.mjs`):** When working in `Gemini CLI` or CI without Antigravity's built-in `browser` subagent, run `node ux-smoke.mjs --url http://localhost:<PORT>` to audit `1280px` / `768px` / `375px` viewports, console errors, HTTP `>=400` responses, and `0px` horizontal overflow automatically.

## 4. Design-First & Forensic Phase Gates (`HOLD` vs. `APPROVED`)

- **Design Contract Before UI Waves:** Lock CSS palette tokens, typography rules (including Arabic `RTL` ligature isolation and `On-Prem Zero-CDN` bundling), `One Primary CTA + Slide-Over Drawers`, and an archived visual mockup (`research/assets/`) inside an explicit Design System `ADR`.
- **Forensic Audit Discipline:** Every gate in the Advisory Office checks actual diffs, migrations, unmocked DB/API tests, and live browser screenshots (never trusting handoff prose alone):
  1. Start immediately with verdict: **`APPROVED`** or **`HOLD`**.
  2. Rank defects strictly as **`P0` (Blocker)**, **`P1` (Must Fix)**, or **`P2` (Polish)** citing exact `file:line`.
  3. Verify zero applied-migration drift, zero weakened assertions (`Ratchet`), and clean `git status` in `<project>/`.

## 5. Golden Conversation Lifecycle, Anti-429 & Dynamic Model Routing

- **Golden Thread Rule:** Open a **new clean conversation** in the Executive Office for each new Phase/Wave, and a **new clean conversation** in the Advisory Office for each new Gate/Live Audit. Keep `HOLD` fix/re-verification loops inside the **same active conversations** so context stays surgical.
- **Anti-429 Guardrails:** Never run `3+` heavy parallel subagents inside a standard chat (`flash` tier for read-only/browser lenses); bound external CLI logs (`--output-last-message`); if a conversation loops `HTTP 429` while quota > 0%, inspect `git diff --stat` and resume in a fresh conversation.
- **Zero-Hallucination Model Routing:** NEVER hardcode or invent specific model names or version numbers. Recommend exact names ONLY from a sanctioned live lookup inside an active `/swarm` session (`swarm(action:"models")`) or from an explicit model list shared by the user in-session; in standard chats, specify **Capability Tier + Mode** (`Active Orchestrator / High-reasoning tier`, `Balanced / Medium coding tier on quota spillover`, and whether to use multi-agent teamwork or omit it for live browser audits).

## 6. Mandatory Two-Way Next-Step Routing Card

Both offices MUST close every phase delivery, `HOLD` fix, audit, or checkpoint with a concise routing card so the user always knows where to paste next:

```markdown
### Next-Step Routing Card
- **Target:** Advisory Office (`<project>-advisory-office`) | Executive Office (`<project>`) | User Action First
- **Conversation:** Same active conversation | Open a new clean conversation
- **Tier & Mode:** [Exact model from `/swarm` or user list if present; else Capability Tier (`Orchestrator / High-reasoning` or `Balanced coding tier`)] + [multi-agent teamwork vs single coordinator for live browser]
- **Ready-to-Copy Message:**
  ```markdown
  [Self-contained handoff brief: read-only rule, branch/commit SHA, diff range, handoff path, gate output, and gate type]
  ```
```
