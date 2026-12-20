# Dual-Office — Conditional Governance Rule

Part of **`dual-office v4.0.0` (Dual-Office)** (`Executive Office` runs the 6-stage verification loop + `.proof/EVIDENCE.md`; `Advisory Office` verifies all claims directly under `STRICT READ-ONLY`). Applies whenever the active workspace uses the Dual-Office architecture (contains `CHARTER.md` + `DECISIONS_LOG.md`, or `AGENTS.md` defines an Executive/Advisory Office, or the user asks for Dual-Office / المكتب الاستشاري / المكتب التنفيذي workflows):

Owner permissions take precedence over every template. Require authorization before Git writes, delegation, shared configuration, publication or spending. Hold delivery if any required check is missing.

## Adaptive routing

For engineering tasks, use the current routing brief when present. Otherwise assess task intent, workspace size and risk before acting. Keep discussion read-only. Choose lite for tiny edits, standard for localized changes, deep across layers, dual-lite for authorization and dual-full for payroll, destructive changes or migrations. Activate relevant installed skills directly. Reassess changed paths before delivery and retain the highest mode within this task. Routing grants no permissions.

Run local checks for every change. For dual modes, use a fresh reviewer and a trusted `adaptive.mjs review` on the pinned checkout. Keep missing evidence on HOLD. Limit recovery to one authorized repair and fresh check, then report remaining gaps. Never invoke a model reviewer without explicit authorization for this project.

1. **Read-Only Boundary:** An Advisory/QA Office (`*-advisory-office`) MUST treat the Executive repository as **STRICT READ-ONLY** — never create, edit, delete, stage, commit, or run state-mutating commands inside it. Write reports, ADRs, and research only inside the advisory folder.
2. **Evidence Over Claims:** Never trust handoff summaries alone. Verify directly against actual source files, SQL migrations, `git diff`, unmocked test results, and live browser inspection (`P0/P1/P2` with `file:line`).
3. **Never Weaken Gates or Tests:** Keep deterministic `gate` checks intact; never relax, mock away, or delete failing assertions to pass.
4. **Progressive Skill Activation:** Load only the matching `dual-office-*` skill (`bootstrap`, `adopt-existing`, `phase-gate`, `live-ux-audit`, `model-orchestration`, `design-contract`) as needed to preserve context and quota.
5. **Handoff:** Name the receiving role, revision, required evidence, remaining checks and permission boundaries. Use a fresh review context for each independent delivery.
