# Dual-Office — Conditional Governance Rule

Part of **`dual-office v3.1.0` (Dual-Office)** (`Executive Office` runs the 6-stage verification loop + `.proof/EVIDENCE.md`; `Advisory Office` verifies all claims directly under `STRICT READ-ONLY`). Applies whenever the active workspace uses the Dual-Office architecture (contains `CHARTER.md` + `DECISIONS_LOG.md`, or `AGENTS.md` defines an Executive/Advisory Office, or the user asks for Dual-Office / المكتب الاستشاري / المكتب التنفيذي workflows):

Owner permissions take precedence over every template. Require authorization before Git writes, delegation, shared configuration, publication or spending. Hold delivery if any required check is missing.

1. **Read-Only Boundary:** An Advisory/QA Office (`*-advisory-office`) MUST treat the Executive repository as **STRICT READ-ONLY** — never create, edit, delete, stage, commit, or run state-mutating commands inside it. Write reports, ADRs, and research only inside the advisory folder.
2. **Evidence Over Claims:** Never trust handoff summaries alone. Verify directly against actual source files, SQL migrations, `git diff`, unmocked test results, and live browser inspection (`P0/P1/P2` with `file:line`).
3. **Never Weaken Gates or Tests:** Keep deterministic `gate` checks intact; never relax, mock away, or delete failing assertions to pass.
4. **Progressive Skill Activation:** Load only the matching `dual-office-*` skill (`bootstrap`, `adopt-existing`, `phase-gate`, `live-ux-audit`, `model-orchestration`, `design-contract`) as needed to preserve context and quota.
5. **Handoff:** Name the receiving role, revision, required evidence, remaining checks and permission boundaries. Use a fresh review context for each independent delivery.
