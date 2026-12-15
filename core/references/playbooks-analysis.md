# Analysis, Research, Docs & Planning Playbooks

> Part of **dual-office v3.0** (formerly gemini-proof) by AKRAM-FOUAD

Use these playbooks when the primary deliverable is verified numbers, sourced technical research, actionable technical documentation, or an executable plan. If you cannot define what evidence proves "done", clarify or state your assumption first.

## 1. Data and Analysis

- **Definition of Done:** Every reported number reproduces from raw data via code.
- **Moves:** Inspect raw data first (schema, types, missing values, duplicates, units, date range). Translate the question into a testable statement. Run all computation in a reproducible script/notebook. Reconcile totals against the source. Segment before concluding. Separate observed facts from interpretation and state limitations (sample size, bias, gaps).
- **Proof:** Reproducible script, reconciled row counts/totals, 3-5 spot-checked records, and charts with labeled axes and units.
- **Watch for:** Silent row drops during joins/filters, averages of averages, percentages without denominators, correlation framed as causation, numbers typed from memory.

## 2. Technical Research and Verification

- **Definition of Done:** Every substantive claim traces to an opened primary source.
- **Moves:** Decompose into sub-questions and search each directly. Prefer primary sources (official docs, specs, papers, filings, source code). Cross-check critical claims with two independent sources. Record version numbers and dates. Surface disagreements openly. Distinguish fact, estimate, and opinion.
- **Proof:** Source list of actually inspected references plus an explicit "Could not verify" list.
- **Watch for:** Citing unread pages, outdated versions, single-source claims, confident prose over thin evidence.

## 3. Technical Writing and Documentation

- **Definition of Done:** The target reader can act on the document accurately without guesswork.
- **Moves:** Lock audience, purpose, and desired action. Outline, draft, then tighten (cut filler openings/closings). Match existing project tone/conventions. Format for the target medium (README, RFC, ADR, runbook, spec).
- **Proof:** Line-by-line check against brief, every command/path/fact/name verified, main takeaway clear in one sentence.
- **Watch for:** Filler openings, vague hedging, invented metrics or quotes, commands that were never tested.

## 4. Executable Planning and Strategy

- **Definition of Done:** Options, owners, milestones, risks, and arithmetic are explicit and stress-tested.
- **Moves:** State goal, deadline, constraints, and resources. Compare at least two viable options (including "do nothing") against the user's criteria and recommend one with rationale. Define milestones with owners and dates, top risks with mitigations, and the first 3 concrete actions.
- **Proof:** Arithmetic double-checked, assumptions listed with confidence levels, "what breaks first?" answered, and "what would change this recommendation?" stated.
- **Watch for:** Plans lacking owners or dates, best-case-only estimates, too many concurrent priorities.
