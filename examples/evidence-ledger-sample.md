# Example evidence ledger

**Goal** — Export returns a report to an admin and rejects the other two test identities.

Reproduce with `node examples/demo/run.mjs --json`. The [reviewer](demo/run.mjs) makes each request against both revisions of the [fixture](demo/deliveries.mjs).

| Criterion | Check | First | Corrected |
|---|---|---|---|
| Admin can export | GET /exports as admin | 200 PASS | 200 PASS |
| Viewer cannot export | GET /exports as viewer | 200 FAIL | 403 PASS |
| Anonymous request is rejected | GET /exports as anonymous | 200 FAIL | 401 PASS |

Production identity verification is outside this fixture. Its role header is only a test input.

For a real handoff, capture the commit, environment, exact check, observed result and status per criterion. Record an unavailable result as **NOT VERIFIED**. Keep raw logs local and redact identifiers before sharing.
