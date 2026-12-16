---
name: dual-office-adopt-existing
description: >-
  Adopt the Dual-Office onto an existing, mature, or already-released codebase
  (brownfield repository) to safely add new features, resume unfinished work, fix production bugs,
  or modernize UI/UX without breaking live functionality or rewriting applied migrations.
---

# Dual-Office Adoption for Existing & Released Projects (Brownfield Protocol)

Use the host's project instruction file wherever this guide says `AGENTS.md`. Preserve existing rules. Obtain owner permission before modifying Git state, publishing, installing dependencies or delegating. If templates are absent, consult the Dual-Office distribution.

Onboarding an existing codebase onto the Dual-Office (`Executive + Read-Only Advisory/QA`) requires protecting what already works in production while establishing strict gates for all new and resumed work.

## Golden Brownfield Safety Rules (Non-Negotiable)
1. **Zero Destructive Overwrites:** NEVER overwrite existing `AGENTS.md`, `package.json`, CI configs, or applied SQL migrations — merge lean guardrails alongside existing conventions and append only new additive migrations.
2. **Branch-First Isolation:** NEVER edit `main`, `master`, or a production release branch directly. Inspect `git status` first; preserve any uncommitted user work cleanly and create a dedicated branch (`chore/dual-office-adoption`, `feat/<slug>`, `fix/<slug>`) before editing code.
3. **Ratchet Gate (No Big-Bang Rewrites):** Do NOT stall work trying to fix historical lint/style debt across untouched files. Build a deterministic `gate` that keeps ALL existing builds/tests green while enforcing strict checks, zero-regression tests, and invariants on **every new or modified file**.
4. **Backwards-Compatibility Contract:** Document live API routes, DB schemas, auth/role semantics, env vars, and released artifacts that MUST NOT break for existing users.

---

## Step 1: Read-Only Forensic Reconnaissance (Before Writing Anything)
Inspect the existing repository (`<project>`) without modifying a single file:
1. Run `git status -sb`, `git log -20 --oneline`, and `git tag -l --sort=-creatordate | head -10`.
2. Map top-level architecture, manifests (`package.json`, `pyproject.toml`, etc.), DB schemas/migrations, existing test suites, CI workflows, and deployment configs (`Dockerfile`, `docker-compose*`, `.env*`).
3. Classify the repository state:
   - **Live/Released** (tagged releases, prod Docker/CI, live users) vs **Paused/WIP** (unfinished branches or uncommitted work).
4. Run the existing build/test suite (`npm test` / `pnpm test` / `pytest`) as-is to record the true baseline pass/fail count.

---

## Step 2: Establish the Independent Advisory Office (`<project>-advisory-office/`)
Create a sibling directory `<project>-advisory-office/` with:
1. **`AGENTS.md`:** Enforce `STRICT READ-ONLY` on `<project>` (zero edits/commits/mutating commands), evidence from real code/SQL/tests only, `P0/P1/P2` reporting with `file:line`, `DECISIONS_LOG.md` updates, and a **Mandatory Next-Step Routing Card** at the end of every gate/review.
2. **`CHARTER.md`:** Same 5 governing rules + 3 review lenses (`DB & Domain Auditor`, `Security & Architecture Auditor`, `QA & Real-Test / UX Reviewer`) + quota-resilience rules.
3. **`DECISIONS_LOG.md`:** Seed **`ADR-001: Existing-System Baseline & Backwards-Compatibility Contract`** listing the locked stack, live external contracts/endpoints/migrations that cannot be broken, and deferred legacy debt boundaries.
4. **`reviews/baseline-audit.md`:** Short forensic snapshot (1–2 pages):
   - Verified Architecture & Healthy Subsystems
   - Existing Test & Security Coverage (baseline command results)
   - **`P0` Live Risks** (if any critical security/data-loss bugs exist today in released code) vs **Deferred Legacy Debt** (explicitly excluded from blocking routine feature work unless touched)
   - Recommended **Work Track** (Track A, B, C, or D below).

---

## Step 3: Install Non-Invasive Executive Guardrails (`<project>/`)
On a clean setup branch (`chore/dual-office-adoption`, or after backing up WIP):
1. **Merge into `AGENTS.md` (~45 lines max):** Preserve existing project rules; add the verified run/test commands, the compatibility contract, the Ratchet rule (no weakening existing tests), and clean feature/phase closure rules (`pnpm gate` / `./scripts/gate` + commit + `docs/handoffs/<slug>-handoff.md` + **Mandatory Next-Step Routing Card** telling the user which Advisory thread to use and whether any manual user action is required first).
2. **Configure a Ratchet `gate` (starter templates in `.dual-office/templates/gates/`):**
   - Run existing typecheck, build, and full existing test suite (must stay green).
   - Run targeted lint/security/migration checks scoped to invariants and changed/new paths so legacy debt doesn't falsely block safe delivery.
3. **Optional shell filter**
   - Use the selected host profile only with approval. Verify its filter with fixtures before use. Require real host permissions for isolation.
4. **Create `docs/handoffs/`** for structured two-way handoffs back to the Advisory Office.

---

## Step 4: Route into the Exact Work Track (Pick What the User Needs)

### Track A — Adding a New Feature / Module to a Live System
1. **Advisory Office (Brief):** Write a 1-page Feature Spec (`research/feat-<slug>-spec.md`) verifying compatibility with live DB tables, auth roles, and API contracts + copy-paste Executive Brief.
2. **Executive Office (Fresh Conversation on `feat/<slug>`):** Implement behind additive migrations/feature flags if risky, add real integration regression tests verifying both the new feature AND untouched old flows, run `gate`, write `docs/handoffs/feat-<slug>-handoff.md`.
3. **Advisory Office (`dual-office-phase-gate`):** Audit `git diff <base>..<head>` -> `APPROVED` or `HOLD`.

### Track B — Resuming an Unfinished Phase or Stalled Work
1. **Advisory Office:** Inspect `git status`, `git diff`, recent commits, and docs to reconstruct exact **Done vs Remaining vs Broken** inventory without redoing completed code.
2. **Executive Office (Fresh Conversation):** Resume strictly from the next uncompleted step, stabilize tests, and pass `gate` before gate review.

### Track C — Fixing Production Bugs or Safe Refactoring
1. **Reproduce First:** Write a failing test or minimal deterministic reproduction before touching production code.
2. **Strangler / Surgical Fix:** Isolate refactored internals behind existing public interfaces so callers and live clients keep working seamlessly; verify via `gate` + Advisory diff audit.

### Track D — Modernizing UI/UX & Commercial Readiness
1. Run **`dual-office-live-ux-audit`** against the running existing app across real roles, viewports (`1280px`, `768px`, `375px`), and locales (`RTL/LTR`).
2. Lock **`dual-office-design-contract`** (`ADR` + tokens) and deliver incremental UI waves (`v1.1 -> v1.2 -> v1.3`) without breaking live backend APIs.

---

## Copy-Paste Onboarding Prompt (Paste Inside Any Existing Project Folder)
```markdown
استخدم مهارة `dual-office-adopt-existing` لربط هذا المشروع القائم بمنهجية المكتبَين (`Dual-Office`) بأمان تام دون كسر أي ميزة أو بيانات قائمة:
1. افحص المستودع قرائياً أولاً (`git status`, `git log`, البنية، الهجرات، الاختبارات، التشغيل الحالي).
2. أنشئ المكتب الاستشاري المستقل (`<project>-advisory-office`) مع `reviews/baseline-audit.md` و`ADR-001` لتثبيت خط الأساس والتوافق العكسي.
3. أضف حواجز المكتب التنفيذي (`AGENTS.md` مدمج دون مسح القواعد القائمة + `Ratchet gate` + فلتر اختياري للأوامر + `docs/handoffs/`) على فرع نظيف.
4. هدفي الآن بعد التجهيز هو: [إضافة ميزة جديدة / استكمال عمل متوقف / إصلاح ومراجعة / تحديث الواجهة وتجربة المستخدم].
```
