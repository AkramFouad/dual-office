## Dual-Office v3.0.0

One agent builds. Another verifies. You decide.

The project formerly known as gemini-proof now ships a runnable HTTP review. With Node.js 22+, run `node examples/demo/run.mjs` from the extracted source. The same three checks hold a faulty export and approve the corrected fixture. Add `--json` for structured evidence.

- Separate Antigravity and Gemini CLI shell configurations, with rejection of malformed command payloads.
- Missing required checks stop delivery with exit 2. A failed check exits 1.
- Windows and Bash installers share one implementation and support undo. Previous rules, references and plugins are preserved.
- Browser tests exercise Arabic RTL pages at three widths and cover broken and unreachable pages.

**Upgrading** — The installer now requires Node.js 22+. Project templates moved to `project/`. Revisit existing hook paths and read-only settings. The advisory filter restricts the entire shell session when enabled. Enforce filesystem isolation in your host.

The demo uses local services. The included checks do not certify live AI sessions, marketplace availability or production security. See the installation and verification guides under `docs/`.
