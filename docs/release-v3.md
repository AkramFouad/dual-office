## Dual-Office v3.1.1

A submitted report can contain all the right numbers without a single test having run. This release separates a matching claim from a result the reviewer can reproduce.

- Fixed OpenCode plugin loading on Windows. The client test loads the phase-gate skill and checks both allowed and restricted operation using a harmless command and scripted local replies.
- Added `verify-evidence.mjs` for independent committed-line, file digest and loopback HTTP checks against a pinned revision.
- Fixed upgrades from v3.1.0 when setup introduces new managed files.

**CI migration required** — `handoff.mjs` now keeps matching submitted JSON on HOLD (exit 2, comparison MATCH). Replace approval steps that used it with [independent checks](https://github.com/AkramFouad/dual-office/tree/v3.1.1/examples/handoff). The verifier only covers the named criteria. Protect the plan and runner and check service provenance separately.

From a trusted Git clone run `node examples/handoff/run.mjs`. The ZIP also includes the model-free HTTP demo at `node examples/demo/run.mjs`. The SHA256SUMS file covers the attached distribution ZIP.

[Upgrade](https://github.com/AkramFouad/dual-office/blob/v3.1.1/docs/install.md) · [Coverage](https://github.com/AkramFouad/dual-office/blob/v3.1.1/docs/verification.md) · [العربية](https://github.com/AkramFouad/dual-office/blob/v3.1.1/README.ar.md)
