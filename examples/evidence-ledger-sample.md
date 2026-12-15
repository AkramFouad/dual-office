# Sample Evidence Ledger (`.proof/EVIDENCE.md`)

> Example artifact generated under **`gemini-proof v2.1`** during a feature delivery. Every criterion requires an observed command/action output before marking `pass`; anything unchecked stays explicitly `not verified`.

**Goal:** Add Fail-Closed RBAC protection and responsive mobile verification for `/api/v1/users` and the User Admin drawer.

| Criterion | Check (Exact Command or Action) | Observed Result | Status |
|---|---|---|---|
| Non-privileged caller rejected (`403`) | `vitest run test/users-rbac.integration.spec.ts` | `12/12 passed` (`403 PRIVILEGE_ESCALATION_FORBIDDEN` when caller lacks target role permissions) | pass |
| Unified deterministic gate passes | `node scripts/gate-node.mjs` | `typecheck`, `lint`, `test`, `build` exited `0` (`0` errors, `0` skipped assertions) | pass |
| Destructive DB command blocked by hook | `PreToolUse` check via `templates/hooks/guard-command.mjs` | Returned `{"decision":"deny","reason":"Blocked DROP DATABASE."}` on Windows UTF-8 BOM & Linux stdin | pass |
| Responsive UI clean at `375px` / `768px` / `1280px` | `node templates/audit/ux-smoke.mjs --url http://localhost:3000` | `0` console errors, `0` HTTP `>=400`, `0px` horizontal overflow across all 3 viewports | pass |
| Production TLS reverse-proxy smoke test | Pending deployment onto staging server with valid cert | Staging certificate not provisioned on local dev machine | not verified |
