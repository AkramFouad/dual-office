## One review plan across coding clients

Set up Dual-Office in a project with Codex, Claude Code, Cursor, OpenCode, Gemini CLI or Antigravity. Use the generic profile for manual review. Each profile installs the same six skills, references and checks. Project setup leaves global settings alone.

From the extracted directory with Node.js 22+ run the local HTTP demo and preview a project installation.

```sh
node examples/demo/run.mjs
node scripts/setup.mjs --host codex --target ../my-project --dry-run
```

Select an existing target directory. Use `--skip-instructions` to keep existing rules. Shell filters are opt-in. Review the [installation and undo guide](https://github.com/AkramFouad/dual-office/blob/v3.1.0/docs/install.md) before enabling them.

- [Review across clients](https://github.com/AkramFouad/dual-office/tree/v3.1.0/examples/handoff) with a separate owner plan and revision-specific evidence.
- [Verification by client](https://github.com/AkramFouad/dual-office/blob/v3.1.0/docs/verification.md) distinguishes simulated shell events from discovery and live sessions.
- [Four live Codex trials](https://github.com/AkramFouad/dual-office/tree/v3.1.0/benchmarks) reached both expected decisions with and without guidance. Guided runs consumed more tokens. Cross-model effectiveness remains unmeasured.

The SHA256SUMS file covers the attached distribution ZIP. [الدليل العربي](https://github.com/AkramFouad/dual-office/blob/v3.1.0/README.ar.md)
