---
name: dual-office-phase-gate
description: >-
  Execute a forensic, evidence-backed Phase Gate audit or HOLD Re-Verification from an independent
  Read-Only Advisory & QA Office against an Executive codebase. Use when the user submits Executive
  handoff output (phase-N-handoff.md, commit SHA, or git diff) for gate review, HOLD check, or
  final phase approval.
---

# Dual-Office Forensic Phase Gate & HOLD Re-Verification

Verify delivered work exclusively from actual code, SQL migrations, `git diff`, and real integration test implementations while keeping the Executive workspace **STRICT READ-ONLY**.

## Decision contract
First distinguish a text assessment from a verified gate. Use only observations from the requested revision, identity and environment. Record the exact source for each observation. A different commit, role or viewport is NOT VERIFIED. A missing check is not a discovered defect.

**Text only or no tools** — stop here. Do not simulate the audit below. Return a short table of required checks, quoted observations and gaps. Never invent commands, results, files, line numbers, scores, defects or subsequent phases. A matching submission can be reported as MATCH. Keep the delivery on HOLD pending independent checks. In a hypothetical exercise that explicitly treats observations as authoritative, label the answer as a simulation.

**Independent review** — preserve the owner-controlled plan and trusted verifier outside the implementer's control. Use `verify-evidence.mjs` for supported checks. Compare its actual output with the original requirements. For unsupported checks, reproduce them directly with a trusted harness and record the observations. Never treat a submitted JSON report, screenshot of a pass, model verdict or an exit code alone as independent proof. Keep HOLD on a failure or any unverified requirement. APPROVED covers only the tested scope and never authorizes deployment.

## Strict Rules
- NEVER create, edit, delete, stage, commit, or run state-mutating commands inside the Executive repository (`<project>`).
- Write reports, ADRs, and research ONLY inside `<project>-advisory-office`.
- Every source finding MUST cite exact `<file>:<line>` (verified by reading the file or diff directly), real exploit/failure path, and exact surgical fix. Never invent line numbers or trust handoff claims unverified.

## Mode A: Full Phase Gate Audit (`reviews/phase-N-gate.md`)

### Step 1: Forensic Scope & Anti-Tampering Check
Run read-only Git checks on `<project>`:
1. `git status -sb` & `git log -5 --oneline` — verify clean working tree on the handed-off commit.
2. `git diff --stat <prev_commit>..<head_commit>` — verify no out-of-scope files or premature future-phase tables/features.
3. `git diff <prev_commit>..<head_commit> -- <test_dirs>` — **Anti-Cheat Audit:** inspect every change to existing phase tests. Flag as `P0`/`P1` if assertions were weakened, deleted, skipped, or mocked away instead of legitimately expanded.

### Step 2: 3-Lens Inspection (Scale Execution to Quota)
Review all applicable areas sequentially. Delegate only with permission and a bounded budget. Skip irrelevant areas explicitly.

1. **Lens 1 — DB & Domain Auditor:**
   - Check SQL migrations + ORM schemas for 100% parity, zero floats on business/financial/tolerance quantities, composite tenant FKs, state machine illegal transitions, `SELECT ... FOR UPDATE` lock ordering (no deadlocks/TOCTOU), and append-only triggers covering `UPDATE`, `DELETE`, **AND `TRUNCATE`**.
2. **Lens 2 — Security & Architecture Auditor:**
   - Check every new route for fail-closed `@RequirePermissions` / auth guard, `.strict()` DTOs, privilege dominance (`targetPerms ⊆ callerPerms`) & branch/tenant scope checks on both read AND write paths, SoD enforcement, file-upload AST/magic-byte validation + entity-link authorization, SSRF/CSV-formula/Zip-bomb defenses, cookie/CSRF/origin checks, zero secrets, and container/On-Prem hardening.
3. **Lens 3 — QA & Real-Test Authenticity Reviewer:**
   - Read integration tests directly: verify real PostgreSQL/DB concurrency tests (`Promise.all` races, `23505`/`409` conflict mapping, `42501` trigger rejections), hostile/malformed inputs, error-boundary consistency (`400/403/404/409` vs uncaught `500`), UI `Idempotency-Key` stability across retries, and responsive `RTL/LTR` / `Zero CDN` hygiene.

### Step 3: Optional second opinion
If the owner permits sharing, send only the approved evidence to a separate review session. Verify findings against the submitted revision. Do not change host settings or spend extra credits. A second model is optional.

### Step 4: Write Report & Copy-Paste Executive Directive
Write `<advisory>/reviews/phase-N-gate.md` (1–2 concise pages, zero bloat):
1. **Header:** Date, inspected commit(s), Verdict (**`✅ APPROVED`** or **`⛔ HOLD`**), counts (`P0 / P1 / P2`), and 1-line note on second opinion if applicable.
2. **Verified Passes:** Concrete items proven in code with `[file](file:///...)` links.
3. **Findings Tables (`P0` Blockers, `P1` Must-Fix, `P2` Improvements):** Exact `file:line`, failure/exploit path, and exact fix. (Require all acceptance evidence and zero `P0` or `P1` findings for `APPROVED`. Missing required evidence means `HOLD`).
4. **Copy-Paste Executive Directive:**
   - On **`HOLD`**: numbered surgical fix instructions (specifying explicitly whether SQL migrations must remain untouched) + required regression tests + `gate` re-run.
   - On **`APPROVED`**: Phase N formal closure + precise Phase N+1 scope, invariants, deferred `P2` items to fold in, and closure criteria.
5. **Mandatory Next-Step Routing Card:** End the chat response (and report footer) with the explicit routing card from `dual-office-model-orchestration` (`Target`, `Same vs New Conversation`, `Required capabilities and permissions`, and the ready-to-copy message box).
6. Confirm `git -C <project> status -sb` is completely untouched before replying.

## Mode B: `HOLD` Re-Verification (Same Advisory Conversation)
1. Run `git diff --stat <hold_commit>..<fix_commit>` and inspect EVERY changed line in `<fix_commit>`.
2. Verify no unauthorized migration edits and no weakened tests.
3. Confirm each `P0` and `P1` item has both the code fix AND a real regression test proving it passes.
4. Update `reviews/phase-N-gate.md` (update top verdict/score + append **Re-Verification & Closure** table), append an `ADR` to `DECISIONS_LOG.md` if core security/architectural baselines were established, verify `<project>` `git status` is clean, and emit the next-phase Kickoff Brief + **Mandatory Next-Step Routing Card** (explicitly directing the user to open a **new clean Executive conversation** for Phase N+1).
