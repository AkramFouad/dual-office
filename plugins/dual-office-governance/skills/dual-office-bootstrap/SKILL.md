---
name: dual-office-bootstrap
description: >-
  Initialize the Dual-Office for any new software project by scaffolding an
  Executive workspace (AGENTS.md, unified gate, PreToolUse command guard, docs/handoffs) and an
  independent strictly Read-Only Advisory & QA Office (AGENTS.md, CHARTER.md, DECISIONS_LOG.md,
  reviews/, research/). Use when starting a new project with separate Executive and Advisory offices.
---

# Dual-Office Bootstrap (`Executive + Advisory/QA Office`)

> **Existing / Already-Released Repository?** If the target folder already has substantial code, applied migrations, or live users, **stop here and use `dual-office-adopt-existing` instead** — it merges guardrails non-destructively, establishes a backwards-compatibility baseline audit, and uses a Ratchet Gate.

Sets up the two-workspace governance model that separates **building** (`<project>/`) from **auditing & architectural control** (`<project>-advisory-office/`) so blind spots, scope creep, and self-grading are eliminated from Day 1.

## Step 1: Gather Project Foundations (Ask Once If Missing)
Before scaffolding, confirm these 5 facts (or infer sensible defaults if the workspace already contains docs/manifests):
1. **Project paths:** Executive workspace path (e.g., `C:\dev\<slug>`) and Advisory Office path (e.g., `C:\dev\<slug>-advisory-office`).
2. **Core domain & stack:** Language, framework, DB, storage, frontend/mobile, deployment model (`Cloud` vs `On-Prem`).
3. **5 Non-Negotiable Invariants:** Project-specific rules that never bend (e.g., decimal precision / zero float, tenant isolation, append-only ledgers, fail-closed auth/RBAC, zero external CDN, strict scope freeze).
4. **Vertical Slices Roadmap:** Phases `0..N` with concrete, testable Gate criteria for each phase.
5. **Deterministic Gate Checks:** Exact commands forming the unified `gate` (`typecheck -> lint -> security checks -> migration check -> real integration tests -> build/bundle audit`).

## Step 2: Scaffold the Advisory & QA Office (`<project>-advisory-office/`)
Create only lean, high-signal governance files:

1. **`AGENTS.md` (~10–15 lines):**
   - `STRICT READ-ONLY` on `<project>` (never create, edit, delete, stage, commit, or run state-mutating commands in the Executive repo).
   - Verify against actual source files, SQL migrations, `git diff`, unmocked tests, and live browser inspection — never trust summaries blindly.
   - Zero bureaucracy: every gate report starts with verdict (`APPROVED` or `HOLD`), followed by `P0/P1/P2` table (`file:line`), verified evidence, a copy-paste Executive Directive, and a **Mandatory Next-Step Routing Card** (`Target`, `Same vs New Conversation`, `Model/Mode`, `Ready-to-Copy Message`).
   - Update `DECISIONS_LOG.md`, `reviews/`, and `research/` inside `<project>-advisory-office` only.

2. **`CHARTER.md`:**
   - Dual-office separation, 5 governing rules (Read-Only, Real Code Evidence, Agile 1–2 Page Reports, No Mock-Only Passes for critical invariants, Scope Freeze).
   - 3 specialized review lenses (`DB & Domain Auditor`, `Security & Architecture Auditor`, `QA & Real-Test / UX Reviewer`).
   - Quota-resilience rule: avoid 3 heavy parallel subagents in standard chats; use `flash` for read-only research or `/teamwork [skip-interview]` for heavy code gates, and NO `/teamwork` for live browser audits.
   - Optional read-only cross-model second opinion via `codex exec -s read-only -C <project> --ephemeral`.

3. **`DECISIONS_LOG.md`:**
   - Seed initial ADRs (`ADR-001` Product Identity & Scope Freeze, `ADR-002` Tech Stack & Invariants, `ADR-003` Dual-Office Governance & Gate Protocol).

4. **Directories:** `reviews/` and `research/` (create `.gitkeep` or initial `phase-0-prep.md` if ready).

## Step 3: Scaffold the Executive Workspace (`<project>/`)
Create lean, deterministic guardrails inside `<project>/`:

1. **`AGENTS.md` (~45 lines max — keep context lean):**
   - Authoritative docs (`docs/ARCHITECTURE.md`, schema doc, workflows/security doc).
   - Unified verification command (`pnpm gate` / `make gate` / `./scripts/gate.*`).
   - The project's 5 Non-Negotiable Invariants.
   - Strict Scope & Migration discipline: build ONLY the active phase; explicit versioned SQL migrations only (forbid auto-push shortcuts); NEVER weaken or delete prior tests.
   - Phase closure condition: unified `gate` passes against real backing services + clean Git commit + `docs/handoffs/phase-N-handoff.md` + **Mandatory Next-Step Routing Card** giving the user a ready-to-copy Advisory Gate prompt and specifying whether to open a new Advisory conversation (`/teamwork [skip-interview]` vs standard live browser) or return to the same Advisory conversation for `HOLD` fixes.

2. **Deterministic Unified Gate (`package.json` / `scripts/gate`):**
   - Chain static checks -> security/route scanners -> migration verification -> real DB/service integration tests -> production build/asset audit (starter templates available in `dual-office/templates/gates/`).

3. **`PreToolUse` Safety Hook (`.agents/hooks.json` + `.agents/hooks/guard-command.mjs`):**
   - Merge the host-specific configuration from `templates/hooks/README.md`. Confirm the hook runs before relying on it. Its shell text patterns only cover selected commands. Configure secrets, approval prompts and workspace isolation through host policy.

4. **Directories:** `reviews/` and `research/` (create `.gitkeep` or initial `phase-0-prep.md` if ready).

## Step 3: Scaffold the Executive Workspace (`<project>/`)
Create lean, deterministic guardrails inside `<project>/`:

1. **`AGENTS.md` (~45 lines max — keep context lean):**
   - Authoritative docs (`docs/ARCHITECTURE.md`, schema doc, workflows/security doc).
   - Unified verification command (`pnpm gate` / `make gate` / `./scripts/gate.*`).
   - The project's 5 Non-Negotiable Invariants.
   - Strict Scope & Migration discipline: build ONLY the active phase; explicit versioned SQL migrations only (forbid auto-push shortcuts); NEVER weaken or delete prior tests.
   - Phase closure condition: unified `gate` passes against real backing services + clean Git commit + `docs/handoffs/phase-N-handoff.md` + **Mandatory Next-Step Routing Card** giving the user a ready-to-copy Advisory Gate prompt and specifying whether to open a new Advisory conversation (`/teamwork [skip-interview]` vs standard live browser) or return to the same Advisory conversation for `HOLD` fixes.

2. **Deterministic Unified Gate (`package.json` / `scripts/gate`):**
   - Chain static checks -> security/route scanners -> migration verification -> real DB/service integration tests -> production build/asset audit (starter templates available in `dual-office/templates/gates/`).

3. **`PreToolUse` Safety Hook (`.agents/hooks.json` + `.agents/hooks/guard-command.mjs`):**
   - Register a Node/cross-platform `PreToolUse` command hook on shell commands (`run_command`, starter templates in `dual-office/templates/hooks/`) returning JSON `{ decision }`:
     - **`deny`:** Destructive/bypass commands (`DROP DATABASE`, `DROP SCHEMA`, `TRUNCATE`, schema push shortcuts like `drizzle-kit push`, `prisma db push --force-reset`, `git push --force`, `git reset --hard`, reading/printing secrets).
     - **`ask` (`force_ask`):** High-impact external commands (`git push`, destructive container volume wipe `docker compose down -v`, external CLI delegation).
     - **`allow`:** Safe dev/test commands (`pnpm gate`, `git status`, `git diff`, migrations check, unit/integration tests).

4. **Directories & Two-Way Handoff:**
   - Create `docs/handoffs/`.

## Step 4: Verify & Deliver Kickoff Messages
1. Verify all scaffolded files exist, `guard-command.mjs` passes a dry-run smoke test (`allow` on safe check, `deny` on destructive test input), and Advisory `AGENTS.md` cleanly locks read-only boundaries.
2. Output two ready-to-copy messages for the user:
   - **Message A (Executive Conversation — Phase 0 Kickoff):** Starts Phase 0 foundation in `<project>/`.
   - **Message B (Advisory Conversation — Standby):** Initializes `<project>-advisory-office/` ready to receive Phase 0 docs or code gate.
