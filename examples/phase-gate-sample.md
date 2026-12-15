# Sample Advisory Phase Gate Report (`reviews/phase-gate-sample.md`)

> Example Read-Only Advisory Gate report (`Dual-Office` mode). Generated in `<project>-advisory-office/` while keeping `<project>/` **`STRICT READ-ONLY`**.

- **Verdict:** **`⏸️ HOLD — 1 P1 Fix Required Before Merge`** *(0 P0, 1 P1, 1 P2)*
- **Target Diff:** `git diff a1b2c3d..d4e5f6a` (`14` files changed, `0` edits to applied migrations)
- **Ratchet & Test Authenticity:** Existing `34/34` baseline tests unmodified and passing; `1` new integration spec added (`+6` cases).

---

## Findings (`file:line` Verified From Actual Code)

| Severity | Location | Observed Defect | Required Fix |
|---|---|---|---|
| **`P1`** | `apps/api/src/users/users.service.ts:188-214` | `PATCH /api/v1/users/:id` updates `assignments` when the caller only holds `USERS_MANAGE`, allowing privilege escalation without `ROLES_MANAGE` dominance check. | Add `assertPrivilegeDominance(callerPerms, nextRolePerms)` inside the transaction (`403 PRIVILEGE_ESCALATION_FORBIDDEN`). |
| **`P2`** | `apps/web/src/components/UserDrawer.tsx:42` | Drawer action button height renders at `38px` on `768px` tablet width (below the `44px` minimum touch target). | Update button utility class to `min-h-[44px]`. |

---

## Verified Clean Invariants
- **Migrations Ratchet:** `0` modified historical SQL migrations; new migration `0004_user_audit_idx.sql` is forward-only.
- **On-Prem / Zero-CDN:** `0` external font or CDN `<link>` references found in production bundle.
- **Repository Hygiene:** `<project>/` working tree untouched (`git status --short` clean).

---

### Next-Step Routing Card
- **Target:** Executive Office (`<project>/`)
- **Conversation:** Same active Executive conversation
- **Tier & Mode:** Primary Coordinator (`Orchestrator / High-reasoning tier`) — **without** multi-agent teamwork (single surgical fix)
- **Ready-to-Copy Message:**
  ```markdown
  Advisory Gate Verdict: HOLD (0 P0, 1 P1, 1 P2).
  Fix these 2 verified items on your current branch without modifying applied SQL migrations:
  1. [P1] apps/api/src/users/users.service.ts:188-214 — enforce privilege dominance (`targetPerms ⊆ callerPerms`) before updating role assignments or passwords, and add a negative HTTP 403 integration test.
  2. [P2] apps/web/src/components/UserDrawer.tsx:42 — raise button height to `min-h-[44px]`.
  Re-run your unified gate, commit cleanly, and return the commit SHA + diff range to the same Advisory conversation for closure.
  ```
