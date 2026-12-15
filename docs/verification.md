# What is verified

The [workflow](../.github/workflows/verify.yml) runs on Windows and Ubuntu with Node.js 22 and Python 3.12. Inspect [runs by revision](https://github.com/AkramFouad/dual-office/actions/workflows/verify.yml) before relying on a particular release.

| Component | Executable check | Boundary |
|---|---|---|
| Rules, packs and plugin | Distribution parity, files, metadata and installation in temporary targets | Client discovery and model behavior need live trials |
| Antigravity and Gemini CLI | [Payloads and command paths](../tests/contracts.test.mjs), malformed input, Windows BOMs | Simulated host inputs, no signed-in session |
| Review | [HTTP demo and incomplete observations](../tests/review.test.mjs) | Only supplied criteria count |
| Node, Python and generic gates | Missing prerequisites, empty configuration and Node pass/fail | Adapt commands to the target repository |
| Browser | [Healthy, broken and unreachable RTL fixtures](../tests/browser.mjs) | Screenshot and smoke checks do not prove an entire user journey |
| Other IDEs, Codex, Cursor, Gemini app, macOS | Instructions or portable scripts available | Live compatibility unverified |

## Core checks

Run `powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\verify.ps1` on Windows or `bash scripts/verify.sh` on Unix. Requires Node.js 22+, npm, Python 3.10+ and Git. No external service or model is needed. Run the browser check separately.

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
