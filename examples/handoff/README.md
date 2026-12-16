# Review across clients

Suppose one agent implemented export and another is reviewing it. Keep the [plan](plan.json) under owner control. Give the reviewer the revision and reproduction steps. Have them rerun the checks independently and record one observation per criterion. In a real project use a full commit ID and describe relevant identity, viewport, data and environment in the criterion.

From the distribution root run each command separately.

```sh
node templates/gates/handoff.mjs examples/handoff/plan.json examples/handoff/incomplete.json
```

HOLD (exit 2). The viewer observation belongs to r42 and a desktop check cannot establish mobile behavior. This fixture contains an unexpected criterion. The checker rejects the set before comparing values.

```sh
node templates/gates/handoff.mjs examples/handoff/plan.json examples/handoff/verified.json
```

APPROVED (exit 0). Try changing the viewer observation to 200 in a copy. A measured mismatch returns HOLD (exit 1). Missing, duplicate, malformed or stale observations return HOLD (exit 2). Names and values must match exactly. Use nonempty strings, numbers or booleans. A local installation places the tool in `.dual-office/templates/gates/`.

The checker reads JSON, executes no submitted commands and ignores any expectations supplied by the observer. It cannot detect fabricated evidence, a mislabeled revision or omitted requirements. Protect the plan and the checker. The owner decides whether to ship.
