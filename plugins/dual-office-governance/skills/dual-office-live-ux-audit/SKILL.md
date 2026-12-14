---
name: dual-office-live-ux-audit
description: >-
  Conduct a live browser End-to-End Product, UX, and Customer-Readiness Audit across user roles,
  desktop/tablet/mobile viewports, and RTL/LTR locales, producing an honest readiness percentage and
  a 3-wave commercial polish roadmap (v1.1 -> v1.2 -> v1.3). Use after core backend phases pass
  their technical gates or when auditing an app from an end-user perspective.
---

# Live End-to-End Product, UX & Customer-Readiness Audit

Technical phase gates verify backend invariants, but real users judge the product through the browser. This skill closes the "90% backend / 30% UI" gap using live browser testing (`browser` subagent) strictly in read-only mode toward the codebase.

## Execution Rules
1. **Run WITHOUT `/teamwork`:** Use a single clean Advisory conversation so the `browser` subagent retains tabs/screenshots cleanly and avoids `HTTP 429` quota exhaustion.
2. **Pass `Model: "flash"`** when invoking the `browser` subagent (unless user explicitly requests another model).
3. **Never probe URLs with `curl`/shell scripts first:** Let the `browser` subagent navigate and test the live UI directly. (If running outside Antigravity without the built-in `browser` subagent, fall back to the standalone Playwright runner `gemini-proof/templates/audit/ux-smoke.mjs` across `1280px` / `768px` / `375px`.)
4. **Combine Browser Evidence + Code Citations:** Pair screenshots and console/network observations with exact `file:line` root causes in `apps/web` / `apps/api`.

## Step 1: Multi-Role, Multi-Viewport Live Walkthrough
Split the walkthrough into focused browser passes (e.g., Pass 1: Admin & Engineering, Pass 2: Operations/Supply/Mobile, Pass 3: QA/Approvals/Exports):

1. **Viewports:** Test at **`1280×800`** (Desktop), **`768×1024`** (Shopfloor Tablet), and **`375×812`** (Mobile).
2. **Locales:** Test both **`RTL` (Arabic)** and **`LTR` (English)** if bilingual.
3. **Personas:** Log in sequentially as each operational role (GM, Engineering, Procurement/Warehouse, Floor Supervisor, QC/QA Manager) to uncover permission and context deadlocks!

## Step 2: Mandatory Live Defect Checklist
Inspect every pass explicitly for these real-world blockers:
- **Session & Navigation (`F5` Test):** Does refreshing the browser (`F5`) log the user out or lose the current URL route?
- **`403` Shared-Lookup Deadlocks:** Do non-admin roles trigger `403 Forbidden` on shared dropdown endpoints (`/projects`, `/branches`, `/materials`), silently emptying forms and disabling buttons?
- **Visual Craft & Cognitive Load:** Are there 10+ flat tabs or stacked create forms instead of a clean `App Shell` (`Sidebar` + `Top Bar` + `DataTable` + `Slide-Over Drawers`)? Are raw database enums (`SERIAL_TAG`, `READY_FOR_DISPATCH`) or developer jargon (`Token Rotate`, `IndexedDB Outbox`, `Zero Float`) exposed?
- **RTL & Typography Integrity:** Does `font-mono` or `letter-spacing` (`tracking-wide`) break Arabic letter ligatures? Do `dir="ltr"` attributes on `<td>` elements misalign RTL table headers?
- **Responsive Overflow & Touch Ergonomics:** Check `document.documentElement.scrollWidth <= window.innerWidth` on `768px` and `375px`. Verify shopfloor controls meet `>= 44px` (`>= 52px` for glove-friendly pass/fail buttons).
- **Missing Real-World CRUD & Flows:** Look for missing Edit/Delete/Archive actions, missing User/Role/Branch UIs despite existing backend routes, missing inline PDF/image preview drawers, missing printable documents (`PO`, `GRN`, `Traveler`, `NCR`, `Packing List`), missing search/filters/pagination, or missing camera QR scan fallback.
- **Lifecycle & Console Cleanliness:** Test opening AND closing modals/drawers/camera scanners (including pressing `Escape` and denying camera permissions!) to catch white-screen React crashes. Record every `console.error`, `CSP` font/script violation, and network `4xx/5xx`.

## Step 3: Write `reviews/<release>-live-ux-audit.md`
Produce an unvarnished, constructive product audit containing:
1. **Honest Readiness Breakdown:** Backend `%` vs Frontend/Workflow `%` vs Overall Customer Readiness `%`, plus Nielsen/UX heuristic score and verified console/network counts.
2. **4-Axis Gap Inventory (`P0 / P1 / P2` with exact `file:line` & screenshots):**
   - `A)` Visual Design, App Shell, Typography & RTL Craft
   - `B)` Missing Real-World Operational Flows & CRUD
   - `C)` Workflow Continuity, Lookup `403` Deadlocks & Friction
   - `D)` Mobile/Tablet Overflow, Offline Clarity & Console/Seed Hygiene
3. **3-Wave Elevation Roadmap (Preserving All Backend Invariants):**
   - **`v1.1` (Usable Release — ~42% -> ~78%):** Close `403` lookup deadlocks via a lean non-financial context endpoint, `F5` session persistence + URL router, fix font/CSP/RTL/overflow bugs, build `App Shell` + `DataTable` + Admin UI + glove-friendly controls.
   - **`v1.2` (Complete Flows — ~78% -> ~92%):** Lock & apply `dual-office-design-contract`, connect chained end-to-end workflows, interactive trees, inline PDF/image preview, camera scanner with graceful fallback, full printable document suite, and enhanced PDF reports.
   - **`v1.3` (Commercial Polish — ~92% -> ~98%):** Role-filtered Pending Tasks inbox, interactive charts, advanced Audit Explorer, offline conflict polish, and clean realistic demo seed data.

Ask the user to approve the 3-wave roadmap before locking it in `DECISIONS_LOG.md` and issuing the `v1.1` Executive Brief.
