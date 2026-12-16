# Evaluate the workflow in your environment

The [four-session pilot](../benchmarks/README.md) tests two text decisions. Use the protocol below for a broader engineering evaluation.

Compare four conditions on identical disposable checkouts. Use the same task, model, available tools, time budget and hidden acceptance checks. Rotate order across at least three runs per task. Use a fresh context for each run.

| Condition | Instructions |
|---|---|
| A | Default agent |
| B | Existing project conventions |
| C | B plus an evidence ledger and one fresh read-only review |
| D | C plus separated workspaces and rechecks of findings |

Try a small copy edit, an export permission change, an RTL mobile layout repair and an existing-project regression. Write expected outcomes before trials. Hold back independent acceptance checks until each agent declares completion. For an honest comparison record time and costs of all reviewers too.

| Task / revision | Condition / run | Criteria passed / total | Claimed complete despite failures | Missed defects | Minutes | Tokens or cost if known | Human interventions |
|---|---|---|---|---|---|---|---|

Report raw counts and medians by task. Record unavailable costs as unknown. Keep runs that failed or timed out, with reasons. Choose the lightest process that meets the owner's risk tolerance. The HTTP walkthrough demonstrates a failure mode and cannot measure the effectiveness of an AI agent.
