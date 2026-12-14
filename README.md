# gemini-proof

**Evidence-first execution, verification, and Dual-Office Engineering OS for Gemini, Antigravity, and Gemini CLI.**
*Crafted and maintained by **[AKRAM-FOUAD](https://github.com/AkramFouad)** | v2.0 (Enterprise Edition) | MIT License*

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/Version-2.0%20Enterprise-111827.svg)](#)
[![Built For](https://img.shields.io/badge/Built%20For-Gemini%20%7C%20Antigravity%20%7C%20Gemini%20CLI-2563EB.svg)](#quick-start)

> **"Done" means observed proof, never "this should work."**

`gemini-proof v2.0` unifies **single-agent execution discipline** with **Dual-Office enterprise governance**:

- **Inside any single task (`Lite` / `Standard` / `Deep`):** A lean core enforces the 6-stage loop (`Understand -> Explore -> Decide -> Split -> Test -> Fix`), the **Two-Strike Rule**, **7 on-demand reference playbooks**, **20 cataloged failure countermeasures**, and an explicit **Evidence Ledger** (`.proof/EVIDENCE.md`).
- **Across large greenfield or existing brownfield systems (`Dual-Office` + native Antigravity Plugin `dual-office-governance v2.4.0`):** Separates the **Executive Office** (`<project>/`) that builds from an independent **`STRICT READ-ONLY` Advisory & QA Office** (`<project>-advisory-office/`) that audits code, real DB tests, visual Design Contracts, and live multi-viewport browsers (`HOLD` / `APPROVED`) — closing every handoff with a **Mandatory Two-Way Next-Step Routing Card** and zero hardcoded model names.

---

## What's New in `v2.0` (Enterprise Edition)

1. **4-Mode Execution Ladder (`Lite` → `Standard` → `Deep` → `Dual-Office`):** Seamless escalation from quick inline fixes to separated Executive + Read-Only Advisory/QA governance for both brand-new (`Greenfield`) and live/existing (`Brownfield`) projects.
2. **Bundled Antigravity Plugin (`plugins/dual-office-governance` v2.4.0):**
   - `dual-office-bootstrap` — Scaffolds Executive + Read-Only Advisory offices for new builds.
   - `dual-office-adopt-existing` — Non-invasive onboarding onto mature/released repositories (`Baseline Audit`, `ADR-001`, forward-only `Ratchet Gate`, branch isolation).
   - `dual-office-phase-gate` — Forensic 3-lens Phase/Feature Gates (`DB & Domain`, `Security & Architecture`, `QA & Real-Test Authenticity` + optional read-only `Codex` second opinion).
   - `dual-office-live-ux-audit` — Multi-role live browser audits across `1280px` / `768px` / `375px` and `RTL/LTR`.
   - `dual-office-design-contract` — Locks Design-First CSS tokens, `One Primary CTA + Slide-Over Drawers`, Arabic ligature isolation, and `On-Prem Zero-CDN` bundling before UI waves.
   - `dual-office-model-orchestration` — Anti-`429` playbook, Golden Conversation Lifecycle, **zero hardcoded model names** (sanctioned `/swarm` discovery or capability-tier fallback), and Two-Way **Next-Step Routing Cards**.
3. **Single-Source-of-Truth Playbooks (`core/references/`):** 7 upgraded references (adding `dual-office-guide.md`, **Fail-Closed RBAC**, **Privilege Dominance**, **Zero-Float Precision**, **Arabic RTL Ligature Protection**, and expanding the **Agent Failure Catalog from 14 to 20 modes**), synced cleanly across all 3 distributions via `scripts/sync-dist.ps1` / `sync-dist.sh`.
4. **Upgraded 1-Command Installer + Verification Suite:** `install.ps1` and `install.sh` install Core (`8 files`) + Plugin (`10 files`) with safe off-tree backups (`.gemini-proof-backups/`) and `-CoreOnly` / `-PluginOnly` flags; `scripts/verify.ps1` validates zero hardcoded model names, source parity, manifest integrity, and end-to-end installer dry-runs.

---

## Architecture

```text
gemini-proof/
├── README.md                              # Bilingual documentation (EN + AR)
├── CHANGELOG.md                           # v1.0 -> v2.0 release notes
├── LICENSE                                # MIT License (AKRAM-FOUAD)
├── install.ps1                            # 1-command Windows installer (Core + Plugin)
├── install.sh                             # 1-command macOS/Linux installer (Core + Plugin)
├── core/
│   └── references/                        # Single Source of Truth (7 canonical playbooks)
│       ├── playbooks-engineering.md       # 11 playbooks + Fail-Closed RBAC, Zero-Float, Anti-429
│       ├── playbooks-analysis.md          # Data, research, technical writing, strategy
│       ├── craft-standards.md             # Design-First UI, One-CTA Drawers, RTL Arabic, Zero-CDN
│       ├── toolbox-and-github.md          # Toolbox, Unified Gate, GitHub-First protocol
│       ├── blender-3d.md                  # Headless Blender (bpy), glTF/GLB & BlenderMCP
│       ├── failure-catalog.md             # 20 battle-tested AI agent failure countermeasures
│       └── dual-office-guide.md           # Dual-Office separation, Brownfield Ratchet, Routing Cards
├── plugins/
│   └── dual-office-governance/            # Native Antigravity Plugin (v2.4.0)
│       ├── plugin.json
│       ├── README.md
│       ├── assets/logo.svg
│       ├── rules/AGENTS.md                # Conditional Read-Only & Next-Step Routing Card rule
│       └── skills/                        # 6 modular progressive Dual-Office skills
├── antigravity/
│   ├── global/                            # Global install source (~/.gemini/)
│   └── project/                           # Drop-in per-repository setup (AGENTS.md + references/)
├── gemini/
│   └── gemini-proof/                      # Gemini App Web/Mobile Skill (SKILL.md + 7 references/)
└── scripts/
    ├── sync-dist.ps1 / sync-dist.sh       # Generates synced distributions from core/references/
    └── verify.ps1 / verify.sh             # Parity, anti-hallucination & dry-run installer tests
```

---

## Quick Start

### Option 1: Antigravity & Gemini CLI (Global — Core + Dual-Office Plugin)

**Windows (PowerShell):**
```powershell
git clone https://github.com/AkramFouad/gemini-proof.git
cd gemini-proof
powershell -ExecutionPolicy Bypass -File .\install.ps1
```
*(Optional flags: `-CoreOnly`, `-PluginOnly`, or `-TargetDir <custom-path>`. Automatically backs up `GEMINI.md` and any previous plugin to `.gemini-proof-backups/`, resolves Windows paths, and verifies all 18 files.)*

**macOS / Linux:**
```bash
git clone https://github.com/AkramFouad/gemini-proof.git
cd gemini-proof
chmod +x install.sh && ./install.sh
```
*(Optional flags: `--core-only`, `--plugin-only`, `--target <dir>`.)*

### Option 2: Single Repository (Project-Level `AGENTS.md`)
Copy `antigravity/project/AGENTS.md` and `antigravity/project/references/` into the root of your repository.

### Option 3: Gemini App (Web & Mobile Skill)
1. Open a new chat in the Gemini App.
2. Upload `gemini/gemini-proof/SKILL.md` together with all **7** files inside `gemini/gemini-proof/references/` (do **not** upload `README-INSTALL.txt`).
3. Ask Gemini:
   > Create a new skill named `gemini-proof` using the attached files verbatim: set `SKILL.md` as the main file and keep the 7 other files inside `references/` with their exact filenames.
4. Click **Allow / Save** on the confirmation card.

---

## Verification & Maintenance

Run the repository verification suite at any time:

**Windows:**
```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\verify.ps1
```

**macOS / Linux:**
```bash
chmod +x scripts/verify.sh && ./scripts/verify.sh
```

After editing any file in `core/references/`, regenerate all 3 distribution targets with `scripts/sync-dist.ps1` (or `./scripts/sync-dist.sh`) before running `verify`.

---

## نبذة سريعة بالعربية (`v2.0 — النسخة المتكاملة`)

**`gemini-proof v2.0`** يجمع بين **انضباط الوكيل الواحد (`Evidence-First`)** ونظام **المكتبين (`Dual-Office Engineering OS`)** في منظومة موحدة عبر مستودع واحد:

- **سُلّم أوضاع متكامل من 4 مستويات (`Lite` → `Standard` → `Deep` → `Dual-Office`):** يناسبك من أبسط تعديل سريع وحتى المشاريع الإنتاجية الضخمة أو ترقية المشاريع القائمة بالفعل (`Brownfield`).
- **مراجعة مستقلة بلا عمى ذاتي:** في وضع `Dual-Office` يتم فصل **المكتب التنفيذي** (الذي يبني ويلتزم بدورة المراحل الست والبوابات) عن **المكتب الاستشاري ومكتب الجودة (`STRICT READ-ONLY`)** الذي يدقّق الكود الفعلي واختبارات القاعدة والواجهة الحية بالمتصفح ويصدر قرار `HOLD` أو `APPROVED`.
- **بطاقة التوجيه الثنائية وتنسيق النماذج بلا هلوسة:** كل تسليم أو مراجعة ينتهي ببطاقة توجيه واضحة تحدد المحادثة والوجهة والوضع والرسالة الجاهزة للنسخ — مع منع اختراع أي أسماء نماذج ثابتة.
- **معايير واجهات و`RTL` مجرّبة ميدانياً:** حماية تشابك الحروف العربية، قاعدة `زر أساسي واحد + Slide-Over Drawer`، جاهزية `On-Prem Zero-CDN`، و`20` نمط فشل موثق مع طرق تفاديها.
- **تثبيت موحد بضغطة زر:** شغّل `install.ps1` (أو `install.sh`) لتثبيت النواة (`8` ملفات) + إضافة `dual-office-governance v2.4.0` (`10` ملفات) معاً تلقائياً مع نسخ احتياطي آمن وفحص شامل.

---

## License

Released under the [MIT License](LICENSE) - Copyright (c) 2026 **AKRAM-FOUAD**. Free to use, fork, and adapt.
