# gemini-proof

**Evidence-first execution, hard guardrails, and Dual-Office Engineering OS for Gemini, Antigravity, and Gemini CLI.**
*Crafted and maintained by **[AKRAM-FOUAD](https://github.com/AkramFouad)** | v2.1 (Enterprise Edition) | MIT License*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/Version-2.1%20Enterprise-111827.svg)](#)
[![Verify CI](https://github.com/AkramFouad/gemini-proof/actions/workflows/verify.yml/badge.svg)](https://github.com/AkramFouad/gemini-proof/actions/workflows/verify.yml)
[![Built For](https://img.shields.io/badge/Built%20For-Gemini%20%7C%20Antigravity%20%7C%20Gemini%20CLI-2563EB.svg)](#quick-start)

> **"Done" means observed proof, never "this should work."**

`gemini-proof v2.1` turns prompt discipline into **enforceable engineering infrastructure**:

- **Inside any single task (`Lite` / `Standard` / `Deep`):** A lean core enforces the 6-stage loop (`Understand -> Explore -> Decide -> Split -> Test -> Fix`), the **Two-Strike Rule**, **6 universal engineering references + optional domain packs**, **20 cataloged failure countermeasures**, and an explicit **Evidence Ledger** (`.proof/EVIDENCE.md`).
- **Hard Guardrails & Cross-Platform CLI Parity (`templates/`):** Drop-in **`PreToolUse` command guard** (`guard-command.mjs`), deterministic **`gate` runners** (`Node.js`, `Python`, `Bash`, `PowerShell`), and a standalone **Playwright multi-viewport live UX auditor** (`ux-smoke.mjs`) so users on `Gemini CLI`, `Codex CLI`, `CI`, or `Antigravity` get mechanical enforcement rather than soft rules alone.
- **Right-Sized Governance (`Dual-Office Lite` & `Full Dual-Office` + `dual-office-governance` v2.5.0):** A 30-second Mode Triage Matrix scales ceremony cleanly — from single-pass Read-Only gates on medium apps (`Dual-Office Lite`) up to full **Executive + `STRICT READ-ONLY` Advisory/QA** separation for greenfield and live `brownfield` enterprise systems, closing every handoff with a **Mandatory Two-Way Next-Step Routing Card** and zero hardcoded model names.

---

## See It in 10 Seconds

**1. Hard `PreToolUse` Guardrail ([`templates/hooks/guard-command.mjs`](templates/hooks/guard-command.mjs)):**
```json
// Blocked before execution (works on Linux, macOS, and Windows PowerShell UTF-8/UTF-16 BOM stdin):
{"decision":"deny","reason":"Blocked DROP DATABASE."}
```

**2. Observed Proof Ledger (never "should work"):**

| Criterion | Check | Observed Result | Status |
|---|---|---|---|
| Non-privileged role blocked (`403`) | `vitest run test/users-rbac.integration.spec.ts` | `12/12 passed` (`403 PRIVILEGE_ESCALATION_FORBIDDEN`) | pass |
| Responsive UI at `375/768/1280px` | `node templates/audit/ux-smoke.mjs --url http://localhost:3000` | `0` console errors, `0` HTTP `>=400`, `0px` overflow | pass |
| Staging TLS reverse-proxy check | Pending staging cert provisioning | Not tested locally | not verified |

> Explore full real-world templates in [`examples/evidence-ledger-sample.md`](examples/evidence-ledger-sample.md) and [`examples/phase-gate-sample.md`](examples/phase-gate-sample.md).

---

## What's New in `v2.1` (Hard Guardrails & Modular Polish)

1. **Drop-In Hard Guardrail Templates (`templates/`):**
   - `templates/hooks/hooks.json` & `templates/hooks/guard-command.mjs`: Mechanically blocks destructive DB/Git/filesystem commands (`DROP DATABASE`, `TRUNCATE TABLE`, schema push shortcuts, `git push --force`, `git reset --hard`) plus read-only boundary violations (`GEMINI_PROOF_READONLY_DIR`).
   - `templates/gates/`: Starter deterministic runners for Node (`gate-node.mjs`), Python (`gate-python.py`), Bash (`gate-generic.sh`), and PowerShell (`gate-generic.ps1`).
   - `templates/audit/ux-smoke.mjs`: Headless Playwright smoke auditor checking `1280px` / `768px` / `375px` viewports for console errors, HTTP `>=400` responses, and `0px` horizontal overflow in `Gemini CLI` or CI.
2. **30-Second Mode Triage & `Dual-Office Lite`:** Eliminates over-engineering on small/medium apps while adding a single-pass Read-Only gate option before graduating to Full Dual-Office.
3. **Neutral Core + Optional Packs (`packs/`):** Moved 3D/Blender workflows into optional `packs/blender-3d.md`, keeping the 6 core references 100% general software engineering.
4. **Two UI Presets (`craft-standards.md`):** Prioritizes existing project/brand systems first, then offers **Preset A (`Calm Precision` — B2B / SaaS / Arabic RTL / Zero-CDN)** and **Preset B (`Expressive / Consumer / Editorial`)**.
5. **Real GitHub Actions CI + `.gitattributes`:** Automated cross-OS verification (`windows-latest` + `ubuntu-latest`) on every push and PR, with deterministic LF/CRLF handling.

---

## Architecture

```text
gemini-proof/
├── README.md                              # Bilingual documentation (EN + AR)
├── CHANGELOG.md                           # Release notes (v1.0 -> v2.1)
├── LICENSE                                # MIT License (AKRAM-FOUAD)
├── .gitattributes                         # Clean LF/CRLF line-ending enforcement
├── .github/workflows/verify.yml           # Cross-OS GitHub Actions CI (Windows + Linux)
├── examples/                              # Sample Evidence Ledger & Read-Only Phase Gate report
├── install.ps1                            # 1-command Windows installer (Core + Packs + Plugin)
├── install.sh                             # 1-command macOS/Linux installer (Core + Packs + Plugin)
├── core/
│   └── references/                        # Single Source of Truth (6 universal engineering refs)
│       ├── playbooks-engineering.md       # 11 playbooks + Fail-Closed RBAC, Zero-Float, Anti-429
│       ├── playbooks-analysis.md          # Data, research, technical writing, strategy
│       ├── craft-standards.md             # Preset A (Calm Precision) & Preset B (Expressive) + RTL
│       ├── toolbox-and-github.md          # Toolbox, Unified Gate, GitHub-First protocol
│       ├── failure-catalog.md             # 20 battle-tested AI agent failure countermeasures
│       └── dual-office-guide.md           # Triage matrix, Dual-Office Lite & Full, Routing Cards
├── packs/
│   └── blender-3d.md                      # Optional domain pack (Headless Blender, GLB, BlenderMCP)
├── templates/
│   ├── hooks/                             # PreToolUse hooks.json + guard-command.mjs
│   ├── gates/                             # gate-node.mjs, gate-python.py, gate-generic.{sh,ps1}
│   └── audit/                             # Standalone Playwright multi-viewport ux-smoke.mjs
├── plugins/
│   └── dual-office-governance/            # Native Antigravity Plugin (v2.5.0)
│       ├── plugin.json
│       ├── README.md
│       ├── assets/logo.svg
│       ├── rules/AGENTS.md                # Conditional Read-Only & Next-Step Routing Card rule
│       └── skills/                        # 6 modular progressive Dual-Office skills
├── antigravity/
│   ├── global/                            # Global install source (~/.gemini/)
│   └── project/                           # Drop-in per-repository setup (AGENTS.md + references/)
├── gemini/
│   └── gemini-proof/                      # Gemini App Web/Mobile Skill (SKILL.md + references/)
└── scripts/
    ├── sync-dist.ps1 / sync-dist.sh       # Generates synced distributions from core/ + packs/
    └── verify.ps1 / verify.sh             # Parity, hook unit tests, syntax & dry-run installer tests
```

---

## Quick Start

### Option 1: Antigravity & Gemini CLI (Global — Core + Packs + Dual-Office Plugin)

**Windows (PowerShell):**
```powershell
git clone https://github.com/AkramFouad/gemini-proof.git
cd gemini-proof
powershell -ExecutionPolicy Bypass -File .\install.ps1
```
*(Optional flags: `-CoreOnly`, `-PluginOnly`, or `-TargetDir <custom-path>`. Backs up `GEMINI.md` and previous plugins outside `config/plugins/` into `.gemini-proof-backups/`, resolves Windows paths, and verifies all 18 files.)*

**macOS / Linux:**
```bash
git clone https://github.com/AkramFouad/gemini-proof.git
cd gemini-proof
chmod +x install.sh && ./install.sh
```
*(Optional flags: `--core-only`, `--plugin-only`, `--target <dir>`.)*

### Option 2: Single Repository (Project-Level `AGENTS.md` + Optional Hard Guardrails)
Copy `antigravity/project/AGENTS.md` and `antigravity/project/references/` into your repository root. To add mechanical enforcement, copy `templates/hooks/` into `.agents/` and adapt one starter script from `templates/gates/` + `templates/audit/ux-smoke.mjs`.

### Option 3: Gemini App (Web & Mobile Skill)
1. Open a new chat in the Gemini App.
2. Upload `gemini/gemini-proof/SKILL.md` together with the **6** files inside `gemini/gemini-proof/references/` (plus `gemini/gemini-proof/references/packs/blender-3d.md` if you work on 3D/Blender; do **not** upload `README-INSTALL.txt`).
3. Ask Gemini:
   > Create a new skill named `gemini-proof` using the attached files verbatim: set `SKILL.md` as the main file and keep the other files inside `references/` (and `references/packs/` for optional packs) with their exact filenames.
4. Click **Allow / Save** on the confirmation card.

---

## Verification & Maintenance

Run the full verification suite locally (also executed automatically on Windows & Linux by GitHub Actions):

**Windows:**
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\verify.ps1
```

**macOS / Linux:**
```bash
chmod +x scripts/verify.sh && ./scripts/verify.sh
```

After editing files in `core/references/` or `packs/`, regenerate all 3 distributions with `scripts/sync-dist.ps1` (or `./scripts/sync-dist.sh`) before running `verify`.

---

## نبذة سريعة بالعربية (`v2.1 — النسخة المتكاملة المحصّنة`)

**`gemini-proof v2.1`** ينتقل من "تعليمات نصية للوكيل" إلى **حواجز هندسية ملموسة تعمل في كل بيئة**:

- **حواجز برمجية جاهزة (`templates/`):**
  - خطاف حماية جاهز (`templates/hooks/guard-command.mjs`) يمنع برمجياً `DROP DATABASE` و`TRUNCATE` و`git push --force` و`git reset --hard` وأي مساس بمجلد القراءة فقط.
  - قوالب بوابات تحقق موحدة جاهزة لـ **Node.js** و**Python** و**Bash/PowerShell** (`templates/gates/`).
  - أداة فحص واجهة حية بـ **Playwright** (`templates/audit/ux-smoke.mjs`) تعمل في `Gemini CLI` و`CI` عبر المقاسات الثلاثة (`1280/768/375px`) لكشف أخطاء الكونسول والشبكة والتجاوز الأفقي.
- **مصفوفة فرز ذكية (30 ثانية) + وضع `Dual-Office Lite`:** تمنع المبالغة والإفراط في المراسم مع المشاريع الصغيرة، وتوفّر مراجعة قرائية سريعة لمشاريع المستوى المتوسط قبل التصعيد إلى النظام الكامل للمكتبين (`Dual-Office`).
- **حيادية كاملة للنواة + حزم اختيارية (`packs/`):** فصل مهام 3D/Blender في حزمة اختيارية، وتوفير نمطي تصميم واضحين (`Calm Precision` و`Expressive`) في `craft-standards.md`.
- **تحقق مستمر عبر GitHub Actions (`CI`) + تثبيت بضغطة زر:** تشغيل الاختبارات تلقائياً على Windows وLinux مع كل تعديل، وتثبيت موحّد في `C:\Users\Dell\.gemini\` مع نسخ احتياطي آمن.

---

## License

Released under the [MIT License](LICENSE) - Copyright (c) 2026 **AKRAM-FOUAD**. Free to use, fork, and adapt.
