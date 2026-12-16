# Contributing to Dual-Office

Start with a reproducible problem and the smallest change that addresses it. Include the host and version, a sanitized input and the observed result. Never submit private prompts, production data or screenshots with credentials.

1. Keep changes scoped. Add a failing behavioral test for a bug.
2. Edit shared guidance in `core/references/` or `packs/` and shared skills in `skills/`. Test client adapters with safe payload fixtures in `tests/platforms.test.mjs`. Regenerate distributions with `scripts/sync-dist.ps1` or `bash scripts/sync-dist.sh`. Review the generated diff.
3. Run the [verification suite](docs/verification.md) and the HTTP demo. Include the browser check for audit changes.
4. Describe what you verified and what remains untested in the pull request. Preserve existing assertions and list any compatibility change.

Use the [security policy](SECURITY.md) for sensitive findings.
