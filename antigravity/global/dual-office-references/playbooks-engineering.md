# Engineering Playbooks

> Part of **dual-office v3.0** (formerly gemini-proof) by AKRAM-FOUAD

Run the matching playbook inside the 6-stage loop; it complements the stages rather than replacing them. Combine two playbooks when a task crosses domains.

## 1. Build a Feature or App

- **Moves:** Agree on the smallest version meeting all criteria. Build one thin vertical slice end-to-end (UI, logic, storage) before widening. Keep the project runnable at every step. Write tests alongside code. Include real sample data and a clear README (what, run, test, layout).
- **Proof:** Clean-start run using only README commands, plus one passing check per success criterion.
- **Watch for:** Building all layers before anything runs, unrequested scope, demo data hard-coded into production paths.

## 2. Fix a Bug

- **Moves:** Reproduce with the smallest failing case (ideally a failing test). Gather facts: exact error, inputs, versions, recent changes (`git log` / `git bisect`). Form one hypothesis, probe it, fix the root cause, add a regression test, and check for the same defect elsewhere.
- **Proof:** Failing repro/test now passes, full suite stays green.
- **Watch for:** Masking bugs with `try/except`, retries, or sleeps; shotgun edits; claiming "cannot reproduce" without matching exact steps/environment.

## 3. Refactor or Upgrade

- **Moves:** Pin current behavior with tests first. Apply small, behavior-preserving commits, each green. For upgrades, read exact version changelogs/migration guides, upgrade one major component at a time, and keep a rollback point.
- **Proof:** Same tests pass before and after; diff confirms intended behavior preservation.
- **Watch for:** Mixing refactors with new features, unrelated "while I'm here" edits, upgrading everything at once.

## 4. Review Code

- **Moves:** Read the diff with surrounding context and stated intent. Audit correctness, edge cases, error handling, security, tests, readability, and performance. Run the code. Rank findings as `blocker` (`P0`), `should fix` (`P1`), or `nit` (`P2`) with file/line, rationale, and fix.
- **Proof:** Every finding cites an exact file and line and, where possible, a concrete failing input.
- **Watch for:** Style nitpicks while functional bugs slip past; unverified claims; trusting handoff summaries without reading the actual diff.

## 5. Web and App UI

- **Moves:** Write a 3-line design brief (style, palette, fonts) and define design tokens first (see `~/.gemini/dual-office-references/craft-standards.md`). Build mobile-first with semantic HTML, accessible labels, and logical focus order. Use `dir="rtl"` and a real local Arabic typeface for Arabic. Design empty, loading, error, and success states with real content. Keep a single primary CTA above tables and open create/edit forms in Slide-Over Drawers or Modals.
- **Proof:** Live browser pass across roles at `375px`, `768px`, and `1280px` (`RTL` & `LTR` if bilingual) verifying zero console/page errors, zero `403/5xx` or CSP violations, zero horizontal overflow, session/route persistence on `F5` reload, and `>= 52px` touch targets on tablet/shopfloor action controls.
- **Watch for:** Unstyled default controls, low contrast (<4.5:1), touch targets <44 px, layout shift, mobile horizontal overflow, synchronous library cleanup throws (e.g., camera/modal teardown before promise settles), and trusting backend test coverage to pass a half-baked UI.

## 6. API and Backend

- **Moves:** Define contract first (routes, methods, request/response schemas, error shape, status codes). Validate strictly at the boundary (reject unknown/extra fields). Enforce **Fail-Closed RBAC** (every handler requires explicit permission or explicit public marker; deny by default), **Privilege Dominance** (`targetPerms ⊆ callerPerms` on user/role/password mutations), and **Tenant/Branch Scope Isolation** derived strictly from verified auth context (never from client payload). Use **Zero-Float Precision** (`NUMERIC` in DB + arbitrary-precision Decimal math in code) for money, weights, tolerances, and inventory. Make retried writes idempotent.
- **Proof:** Real requests (`curl` / HTTP client) and unmocked integration tests demonstrating status codes and payloads for success, bad input, extra fields, missing auth, privilege escalation, cross-tenant/cross-branch access, and oversized payloads.
- **Watch for:** Trusting client `tenantId`/`branchId` input, `TOCTOU` races without `FOR UPDATE` locks, leaking stack traces or secrets in errors, floating-point drift on business quantities, and missing rate limits on auth or expensive endpoints.

## 7. Automation and Scripts

- **Moves:** Define trigger, input, output, and failure behavior. Make execution idempotent (safe to re-run). Add `--dry-run` mode and clear structured logs. Read config/secrets from environment variables (never interpolate secrets into CLI strings where `ps` or logs expose them). Handle partial failures safely. Schedule last.
- **Proof:** Run on sample/copy, second run changes nothing, interrupted run resumes cleanly, logs reviewed.
- **Watch for:** Destructive defaults, missing dry-run, hard-coded paths, silent failures, unbounded retries/loops, and shell injection via unvalidated identifiers/paths.

## 8. Performance

- **Moves:** Define target metric and realistic baseline. Profile to identify the true bottleneck instead of guessing. Change one variable at a time, re-measure identically, and keep only verified gains.
- **Proof:** Before/after comparison table measured under identical conditions.
- **Watch for:** Optimizing cold paths, unrepresentative micro-benchmarks, caching without invalidation strategy.

## 9. Security

- **Moves:** Map assets, entry points, and trust boundaries. Audit input validation, authN/authZ, Fail-Closed RBAC, Privilege Dominance, cross-tenant/branch isolation, secrets, injection (SQL, command, XSS, path traversal, PDF active content via AST rather than raw regex), dependency vulnerabilities (`npm audit`, `pip-audit`), leaked secrets (`gitleaks`), least privilege, and safe defaults. Fix highest risk first. Only test systems you own or have explicit permission to test.
- **Proof:** Automated route-security scanner + dependency/secret output + a verified exploit attempt against your own test instance that fails cleanly after the fix.
- **Watch for:** Security by obscurity, client-only checks, trusting filename extensions over magic-byte/AST inspection, leaving secrets in Git history (always rotate, not just delete).

## 10. Deploy and Operations

- **Moves:** Confirm target and access. Back up anything being overwritten (never place backup folders inside live plugin/app auto-scan directories). Deploy to staging/copy first when possible. Verify On-Prem / Zero-CDN asset bundling if air-gapped or offline-resilient. Document and verify rollback before starting. Run smoke tests and inspect logs afterward. Ask before irreversible production changes.
- **Proof:** Live URL/endpoint health check, clean logs, documented/tested backup & restore drill, artifact hashes if applicable.
- **Watch for:** Deploying from a dirty Git tree, missing env vars, stale caches serving old artifacts, Docker Compose `$VAR` unescaped host interpolation, and no rollback path.

## 11. Database Changes

- **Moves:** Snapshot/back up first. Enforce the **Forward-Only / Ratchet Rule** on existing or released projects: NEVER rewrite, edit, or delete already-applied migrations — add explicit, versioned forward-only migrations instead. Test on a real DB copy with realistic data. Protect append-only financial/audit ledgers with DB-level `UPDATE`/`DELETE`/`TRUNCATE` triggers. Verify indexes with `EXPLAIN`. Run data backfills as dry-runnable scripts with row-count verification.
- **Proof:** Migration SHA parity check (`no applied migration drift`), row counts before/after, constraints/triggers intact, unmocked app integration suite green against migrated copy.
- **Watch for:** Schema push tools bypassing migration history, lossy column type changes, destructive migrations without backup, testing directly on production.

## Long-Task, Sub-Agent & Anti-429 Orchestration

- **Checkpoints & Unified Gate:** Commit verified steps with concise "what and why" messages; maintain a single deterministic verification gate (`typecheck` + `lint` + `security` + `migrations` + `integration` + `build`) and never relax assertions to force it green.
- **Context & Anti-`HTTP 429` Hygiene:** Store file paths, symbols, line numbers, and next actions in `.proof/PLAN.md` instead of re-reading large files. Redirect/bound external CLI output (e.g., `--output-last-message`) rather than flooding context. Never launch bursts of simultaneous heavy subagents inside a standard chat; use lightweight/fast tier for read-only research and browser passes.
- **Saturated Trajectory Escape:** If a conversation hits repeated `HTTP 429 RESOURCE_EXHAUSTED` while account quota remains > 0%, stop hitting Retry — inspect `git status` + `git diff --stat`, open a fresh conversation, and pass a concise resume brief.
- **Dynamic Model & Tier Hygiene:** Never hardcode, guess, or invent specific model names or version numbers. Recommend exact names ONLY from a live sanctioned lookup inside an active multi-agent swarm or from names explicitly shared by the user in-session; otherwise specify **capability tier + mode** (`Active Orchestrator / High-reasoning tier`, `Balanced / Medium coding tier`, `Fast tier`).
- **Sub-agents (when supported):** Use for independent parallel work with a complete brief (goal, files, constraints, expected output, off-limits). Never let two agents edit the same file simultaneously, and never delegate final verification.
