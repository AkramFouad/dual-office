---
name: dual-office-model-orchestration
description: >-
  Quota-smart multi-model orchestration and conversation lifecycle playbook for Dual-Office
  workflows. Prevents HTTP 429 RESOURCE_EXHAUSTED, optimizes multi-provider & Codex CLI usage,
  prevents context bloat, and standardizes clean conversation handoffs across phases and waves.
---

# Dual-Office Model Orchestration & Anti-429 Playbook

Operational lessons from running multi-phase Dual-Office builds under real model quotas. Follow these rules to keep throughput high, avoid `HTTP 429` lockouts, and maintain context purity.

## 1. Dynamic Model Discovery & Capability-Tier Routing Matrix

> **Dynamic Account Model Discovery & Anti-Hallucination Rule:**
> 1. **Inside an active `/swarm` session:** Call `swarm(action:"models")` and recommend ONLY exact names returned from the user's live account roster.
> 2. **If the user showed/listed their models in the current chat:** Recommend ONLY exact names visible in that list.
> 3. **Standard non-swarm conversations:** Antigravity does not expose a documented agent tool or CLI to enumerate the user's Model Picker outside `/swarm` (and agents MUST NOT call `swarm` unprompted or probe undocumented local host endpoints). Therefore, **NEVER hardcode, guess, or invent specific model names or version numbers** — recommend by **Capability Tier + Mode** so the user picks the matching model in their Model Picker.

| Task Type | Recommended Tier / Mode | Critical Rule |
|---|---|---|
| **Primary Coordinator (Both Offices)** | `Active Orchestrator / High-reasoning tier` | Keep one primary coordinator active; do not micro-switch models manually unless quota hits 0%. |
| **Read-Only Subagents (`research`)** | `flash` tier (sequential or targeted) | **NEVER** launch 3 simultaneous heavy-tier subagents inside a standard chat — triggers `HTTP 429`. |
| **Heavy Code / Security Gates** (no live browser) | `/teamwork [skip-interview]` | Use when a phase adds major concurrency, state machines, triggers, and security boundaries (e.g., Supply Chain / MES / QMS). |
| **Live Browser UX Audits** | Standard coordinator + `browser` (`flash`) | **Do NOT use `/teamwork`** when running live multi-step browser audits; keep one unified coordinator managing the browser tab passes. |
| **Quota Spillover (Alternate Provider)** | `Balanced / Medium coding tier` (with available quota in `View Usage`) | Avoid burning an ultra-expensive/top reasoning tier on initial file exploration (it exhausts 5h quota fast). Reserve balanced/medium tier for coding & refactors. |
| **Third-Party Delegation (`Codex CLI`)** | `codex exec --ephemeral` (bounded) | Offload **isolated, well-specified slices** only (tests, standalone UI tabs, pure math helpers). Keep SQL migrations, RBAC guards, and core state machines on the primary coordinator. |

## 2. Anti-`HTTP 429` & Anti-Context-Poisoning Protocol
1. **Guard `codex exec` Output Size:**
   - NEVER dump thousands of lines of `codex exec` stdout into the coordinator context (bloating context triggers persistent `HTTP 429` in that thread).
   - Always redirect or bound output (`--output-last-message <tmp/summary.md>`) and inspect actual file changes via `git status` + `git diff --stat` + targeted `read_file`.
2. **Never Loop `Retry` on a Poisoned Trajectory:**
   - If a conversation repeatedly fails with `HTTP 429 RESOURCE_EXHAUSTED` immediately after a large task while `View Usage` shows your primary model quota > 0%, the conversation state itself is saturated.
   - **Fix:** Stop hitting `Retry`. Run `git status` and `git diff --stat` to verify what already landed on disk, open a **brand-new conversation**, and pass a concise resume brief listing completed files vs remaining steps.
3. **Combine Advisory Verification + Next-Wave Prep:**
   - Bundle `HOLD` re-verification findings together with any approved ADR/design instructions for the next wave in one message so the Advisory Office closes the current gate and issues the next kickoff brief in a single pass.

## 3. Golden Conversation Lifecycle
- **Executive Office (`<project>`):**
  - Open a **fresh conversation** for each major Phase (`Phase 0`, `Phase 1`, ...) or UI Wave (`v1.1`, `v1.2`, `v1.3`).
  - Keep `HOLD` remediation inside the **same** Executive conversation (until final `APPROVED`).
- **Advisory Office (`<project>-advisory-office`):**
  - Open a **fresh conversation** for each major Phase Gate or Live UX Audit.
  - Keep `HOLD` re-verification inside the **same** Advisory conversation so the auditor retains exact line-by-line context of the initial findings.

## 4. Mandatory Two-Way Next-Step Routing Card Standard

Every completed turn from **either office** (phase delivery, `HOLD` fix, gate verdict, live audit, or decision checkpoint) MUST end with a structured Routing Card so the user never has to guess where to go next or which conversation to use:

| Transition | Target | Conversation | Mode / Model |
|---|---|---|---|
| **Executive finished new Phase / Wave** | Advisory Office | **New clean conversation** | `Active Orchestrator / High-reasoning tier` + `/teamwork [skip-interview]` for heavy code/DB gates; **NO `/teamwork`** if gate requires live `browser` audit |
| **Executive finished `HOLD` fixes** | Advisory Office | **Same active Advisory conversation** | Same model (**NO `/teamwork`**) so auditor retains exact `HOLD` findings context |
| **Advisory issued `HOLD` verdict** | Executive Office | **Same active Executive conversation** | Same model (**NO `/teamwork`**) |
| **Advisory issued `APPROVED` -> Next Phase/Wave** | Executive Office | **New clean conversation** | `Active Orchestrator / High-reasoning tier` (or `Balanced / Medium coding tier` on quota spillover) |
| **Manual check / approval / destructive op needed** | **User Action First** | Wait for User in current office | Explicit user checklist before forwarding anywhere |

### Standard Routing Card Output Format (Include at Bottom of Response)
```markdown
### الخطوة التالية الموصى بها (Next-Step Routing Card)
- **الوجهة:** المكتب الاستشاري (`<advisory>`) | المكتب التنفيذي (`<project>`) | إجراء مطلوب منك أولاً
- **المحادثة:** نفس المحادثة الجارية | **افتح محادثة جديدة نظيفة (`+ New Conversation`)**
- **النموذج والوضع:** `[اسم النموذج الفعلي من قائمة حسابك إن رُصد في الجلسة أو من swarm(action:"models") داخل /swarm؛ وإلا حدّد الفئة فقط مثل: المنسّق الأساسي (Orchestrator / High-reasoning) أو الفئة المتوازنة عند نفاد الحصة]` + (`مع /teamwork [skip-interview]` | **بدون** `/teamwork`)
- **الرسالة الجاهزة للنسخ:**
  ```markdown
  [Self-contained handoff payload with read-only rule / commit SHA / diff range / gate type]
  ```
```

### Copy-Paste Executive -> Advisory Payload Template (Heavy Code Gate)
```markdown
/teamwork [skip-interview]
Read `<advisory>/AGENTS.md`, `CHARTER.md`, `DECISIONS_LOG.md`, and the latest `reviews/` report. Keep `<project>` STRICT READ-ONLY.
Use `dual-office-phase-gate` to audit Phase <N> (`<prev>..<head>`, `<project>/docs/handoffs/phase-<N>-handoff.md`) across all 3 lenses and write `reviews/phase-<N>-gate.md` ending with your Next-Step Routing Card.
Verified summary: <1-3 lines of gate & real DB test counts>.
```

### Copy-Paste Executive -> Advisory Payload Template (Live Browser / UI Wave Gate — NO `/teamwork`)
```markdown
Read `<advisory>/AGENTS.md`, `CHARTER.md`, `DECISIONS_LOG.md`, `research/design-system-reference.md`, and the latest `reviews/` report. Keep `<project>` STRICT READ-ONLY.
Use `dual-office-phase-gate` + `dual-office-live-ux-audit` to audit `<release>` (`<prev>..<head>`, `<project>/docs/handoffs/<release>-handoff.md`) across code and live browser (`http://localhost:<PORT>`, `1280px`/`768px`/`375px`, `RTL/LTR`), and write `reviews/<release>-gate.md` ending with your Next-Step Routing Card.
```
