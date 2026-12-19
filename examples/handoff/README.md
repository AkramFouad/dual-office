# From submitted claims to independent observations

## Compare a submission

From the distribution root, run these separately. Both examples deliberately return exit 2.

```sh
node templates/gates/handoff.mjs examples/handoff/plan.json examples/handoff/incomplete.json
node templates/gates/handoff.mjs examples/handoff/plan.json examples/handoff/verified.json
```

The first submission contains a stale revision and an unexpected viewport. The second matches every expected value. Anyone with the plan could have written those numbers. Since v3.1.1 even a perfect submission returns **MATCH / HOLD**, never APPROVED. An observed discrepancy in submitted values returns 1. Missing, invalid or matching data returns 2. The CLI reads data only.

## Reproduce the result

In a trusted **Git clone** of Dual-Office run

```sh
node examples/handoff/run.mjs
```

The [walkthrough](run.mjs) reads one committed source line and queries two loopback fixtures with the same four criteria. The first fixture gives a viewer and an anonymous visitor access. The second restricts access. Exit 0 from the walkthrough means it reproduced both outcomes.

```text
initial HOLD PASS, PASS, FAIL, FAIL
corrected APPROVED PASS, PASS, PASS, PASS
```

Both fixtures are part of the same demonstration commit. The test role header is a simulation. Real access checks require the application's authentication and a trusted test environment.

## Check your own revision

1. Keep the verifier, plan and results under reviewer control. Run from a trusted Dual-Office distribution outside the submitted project. Use a trusted Git checkout of the target. Confirm its full commit ID independently, for example with `git -C ../target rev-parse HEAD`.
2. Write a plan with your own acceptance criteria. Replace the placeholder with the confirmed full lowercase commit ID. The following source-only example checks this repository.
3. Run the verifier directly. Never infer approval from a pasted report or an untrusted job.

```json
{
  "revision": "REPLACE_WITH_FULL_COMMIT_ID",
  "criteria": [
    {"criterion":"project heading","type":"line","path":"README.md","line":1,"expected":"# Dual-Office"}
  ]
}
```

```sh
node templates/gates/verify-evidence.mjs ../owner-plan.json ../target
```

For HTTP checks add `--port 3000` using your trusted local test service's port. Start that service independently from the pinned revision. Use disposable test data and safe GET endpoints. Examples of individual criteria follow.

| Type | Required fields beyond `criterion` and `type` | Observation |
|---|---|---|
| `line` | `path`, positive one-based `line`, nonblank `expected` text | Exact UTF-8 line match. The report gives a boolean and omits source text. |
| `sha256` | `path`, `expected` as 64 lowercase hexadecimal digits | SHA-256 of the committed file bytes. |
| `http-status` | `path` such as `/exports`, numeric `expected` such as `403`, optional `role` such as `viewer` | GET on `127.0.0.1` only, no redirects followed. If supplied, `role` becomes `X-Fixture-Role`. The service must return the full commit ID in `X-Dual-Office-Revision`. |

The checker supports 1–100 uniquely named criteria, regular committed files up to 8 MiB and a three-second timeout per request. It checks HEAD before and after observing. Source checks ignore staged, untracked and working-tree edits. It never runs submitted commands or accepts an observations file. Use `.dual-office/templates/gates/` for the installed copy only if that copy is protected from edits.

**Interpretation** — Exit 0 means APPROVED for the exact measured criteria. Exit 1 means HOLD for a mismatch. Exit 2 means HOLD when verification is incomplete or invalid. Treat any unexpected failure as HOLD. A service can misreport its revision. A passing line check cannot establish runtime behavior. Verify browser layout, real authentication and other requirements with independent tests before accepting the delivery. The owner decides what ships.
