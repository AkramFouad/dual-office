# Dual-Office Review Guide

### Working across clients

The two offices can use different tools and models. The owner preserves the acceptance plan outside the implementer's control. Pin the revision and record identity, environment and viewport in each criterion. Share the diff and reproducible checks with a fresh reviewer who can verify them independently. Use `templates/gates/handoff.mjs` with a separate plan and observations file for mechanical comparisons. A match is only a claim. Use `templates/gates/verify-evidence.mjs` from a trusted distribution with the owner’s plan and a pinned checkout for source lines, file digests or loopback status checks. Record actual observations. Never fill evidence gaps with invented commands or findings. Keep HOLD for every unmet or unverified requirement.

> Part of **dual-office v4.0.0** by AKRAM-FOUAD

Use **Dual-Office Mode** when project complexity or risk means single-agent self-grading would leave dangerous blind spots. Do NOT over-engineer small tasks — triage first using the table below.

> Use the six optional skills for setup, adoption, phase review, UX review, design and reviewer selection. Each host profile maps these skills to its own discovery paths.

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

- **New Project (`Bootstrap`):** Initialize `<project>/` with lean `AGENTS.md`, deterministic unified `gate` (`templates/gates/`), optional shell command guard (`templates/hooks/`), and `docs/handoffs/`. Initialize `<project>-advisory-office/` with `CHARTER.md`, `DECISIONS_LOG.md`, `reviews/`, and `research/`.
- **Existing / Released Project (`Adopt Existing`):**
  1. Run a read-only **Baseline Audit** in the Advisory Office (`reviews/baseline-audit.md`) mapping live functionality, schema, tests, and risks.
  2. Record backwards-compatibility rules in `ADR-001` (`DECISIONS_LOG.md`) before changing any code.
  3. Install a non-invasive **Ratchet Gate** in `<project>/` that freezes existing migration SHAs (forward-only migrations only) and never weakens passing tests.
  4. Route work on an isolated branch into the matching track: `New Feature`, `Resume Unfinished Work`, `Bugfix / Refactor`, or `UI/UX Modernization`.

## 3. Checks and platform limits

Use the adaptable templates from `templates/` in the `dual-office` repository:
- **Deterministic Gates (`templates/gates/`):** `gate-node.mjs`, `gate-python.py`, `gate-generic.sh`, `gate-generic.ps1`.
- **Shell filters:** Use the appropriate host profile if shell interception is supported. A command filter can miss writes. With `DUAL_OFFICE_READONLY_DIR` set, it restricts the whole shell session to basic Git inspection. Require host read-only permissions for the review workspace. Run builds or tests in an isolated copy and write reports outside the reviewed tree.
- **Evidence:** Require observations for every acceptance criterion. An unavailable observation or a gate exit of 2 means `NOT VERIFIED` and blocks approval. The human owner decides whether to release.
- **Live UX Smoke Auditor (`templates/audit/ux-smoke.mjs`):** When a live browser tool is unavailable, run `node ux-smoke.mjs --url http://localhost:<PORT>` to audit `1280px` / `768px` / `375px` viewports, console errors, HTTP `>=400` responses, and `0px` horizontal overflow automatically.

## 4. Design-First & Forensic Phase Gates (`HOLD` vs. `APPROVED`)

- **Design Contract Before UI Waves:** Lock CSS palette tokens, typography rules (including Arabic `RTL` ligature isolation and `On-Prem Zero-CDN` bundling), `One Primary CTA + Slide-Over Drawers`, and an archived visual mockup (`research/assets/`) inside an explicit Design System `ADR`.
- **Forensic Audit Discipline:** Every gate in the Advisory Office checks actual diffs, migrations, unmocked DB/API tests, and live browser screenshots (never trusting handoff prose alone):
  1. Start immediately with verdict: **`APPROVED`** or **`HOLD`**.
  2. Rank defects strictly as **`P0` (Blocker)**, **`P1` (Must Fix)**, or **`P2` (Polish)** citing exact `file:line`.
  3. Verify zero applied-migration drift, zero weakened assertions (`Ratchet`), and clean `git status` in `<project>/`.

## 5. Golden Conversation Lifecycle, Anti-429 & Dynamic Model Routing

- **Golden Thread Rule:** Open a **new clean conversation** in the Executive Office for each new Phase/Wave, and a **new clean conversation** in the Advisory Office for each new Gate/Live Audit. Keep `HOLD` fix/re-verification loops inside the **same active conversations** so context stays surgical.
- **Quota:** Bound parallelism and output. On rate limits pause, respect retries and record a checkpoint. Never switch providers or spend additional credits without permission.
- **Model choice:** Use documented, available capabilities and the approved budget. The same model in a fresh session can review another session’s work.

## 6. Mandatory Two-Way Next-Step Routing Card

Both offices MUST close every phase delivery, `HOLD` fix, audit, or checkpoint with a concise routing card so the user always knows where to paste next:

```markdown
### Next-Step Routing Card
- **Target:** Advisory Office (`<project>-advisory-office`) | Executive Office (`<project>`) | User Action First
- **Conversation:** Same active conversation | Open a new clean conversation
- **Capabilities:** [Tools, review scope, permissions and cost ceiling]
- **Ready-to-Copy Message:**
  ```markdown
  [Self-contained handoff brief: read-only rule, branch/commit SHA, diff range, handoff path, gate output, and gate type]
  ```
```
