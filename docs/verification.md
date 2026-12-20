# What is verified

The [workflow](../.github/workflows/verify.yml) runs on Windows and Ubuntu with Node.js 22 and Python 3.12. Inspect [runs by revision](https://github.com/AkramFouad/dual-office/actions/workflows/verify.yml) before relying on a particular release.

[Router tests](../tests/route.test.mjs) cover Arabic and English cases, path escalation, symlinks and scan limits. [Adapter tests](../tests/adaptive.test.mjs) exercise event payloads, the portable generator and a local HOLD, stale revision and corrected approval. These fixtures establish specific behavior. No classification accuracy estimate is available.

## Coverage by client

[Platform tests](../tests/platforms.test.mjs) create a temporary project for each profile, compare all six installed skills, exercise optional commands with simulated inputs, and undo the installation. They use no provider accounts. Shell contracts check allow or abstain, deny and malformed input. Client discovery, hook invocation and model performance are separate questions.

| Profile | Local or CI evidence beyond setup | Still unverified |
|---|---|---|
| Codex | Bash protocol fixtures. [Four live text sessions](../benchmarks/README.md) with CLI 0.177.3 on Windows | Automatic skill invocation and live hook enforcement |
| Claude Code | Bash protocol fixtures including preservation of native prompts | Live client and model |
| Cursor | `beforeShellExecution` protocol fixtures | Live client and model |
| OpenCode | [Real CLI 1.18.26 on Windows](../tests/opencode.py) loads the skill and allows or blocks a harmless command with local scripted replies | A live model session invoking the plugin |
| Gemini CLI | `BeforeTool` fixtures. Isolated CLI 0.35.1 skill listing stopped at authentication | Client discovery and live enforcement |
| Antigravity | `PreToolUse` fixtures and separate strict plugin validation job | Live client behavior and project skill discovery |
| Generic | Local files and [JSON handoff](../examples/handoff/) | Manual use only |

Additional checks cover [Windows BOMs and command paths](../tests/contracts.test.mjs), [installation recovery](../tests/install.test.mjs), [HTTP review](../tests/review.test.mjs), gate prerequisites, and [healthy, broken and unreachable RTL fixtures](../tests/browser.mjs). macOS is outside the CI matrix. No result here demonstrates equal model quality or full user-journey coverage.

## Core checks

Run `powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\verify.ps1` on Windows or `bash scripts/verify.sh` on Unix. Requires Node.js 22+, npm, Python 3.10+ and Git. No external service or model is needed. Run the browser check separately.

For the standalone Windows host check, use `python tests/opencode.py PATH_TO_OPENCODE_EXE` with the native executable and `rg.exe` (ripgrep) on PATH for offline skill discovery. The test runs the installed adapter inside the actual client, isolates user settings and supplies its own local tool requests. It does not measure a model's decision quality.

## Independent evidence

[Verifier tests](../tests/evidence.test.mjs) create disposable Git fixtures, reject invented file references and stale revisions, and exercise role-specific HTTP responses, redirects and changes during review. [The guide](../examples/handoff/) documents the trusted inputs and supported observations. The offline comparator alone never returns exit 0. Matching submitted values remain on HOLD.

## Gate semantics

| Exit | Meaning | Delivery |
|---|---|---|
| 0 | PASS for the configured checks | Eligible for human review |
| 1 | FAIL | HOLD |
| 2 | NOT VERIFIED, e.g. a missing required tool | HOLD |

Treat any unexpected process failure as HOLD. In [gate-node.mjs](../templates/gates/gate-node.mjs) configure `required` (defaults to `test`). Other recognized scripts run when defined. In [gate-python.py](../templates/gates/gate-python.py) every listed tool is required. Configure each generic template with trusted commands before use. These runners observe exit codes. Inspect what the underlying tests actually exercise.

The [review helper](../templates/gates/review.mjs) accepts an array of named checks with an expected scalar value and an async or synchronous observation. It returns a verdict and a row per criterion. Empty plans, duplicate names, missing observations and thrown checks block approval. Only use trusted check definitions. Compare the plan against the owner's criteria before running it. The [demo](../examples/demo/run.mjs) illustrates the API.

## Browser

In a development checkout with npm available, run

```sh
npm install --ignore-scripts --no-save --no-package-lock playwright@1.62.1
npx --no-install playwright install chromium
node --test tests/browser.mjs
node templates/audit/ux-smoke.mjs --url http://127.0.0.1:3000 --out .proof/ux
```

The last command requires your own running app. Set `DUAL_OFFICE_BROWSER_CHANNEL=chrome` to use an installed Chrome. The auditor visits the URL in three fresh contexts and records page errors, console errors, HTTP errors and overflow. Use a disposable environment. Screenshots can contain sensitive data.

## Host validation

The plugin job checks a pinned Google Antigravity CLI 1.5.31 download against its SHA-512 digest on a hosted Windows runner. Where the official CLI is available, run `agy plugin validate --strict ./plugins/dual-office-governance`. A valid plugin structure does not establish a live review session. Test discovery, invocation and actual permissions in an isolated workspace before relying on enforcement.
