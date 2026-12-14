---
name: dual-office-design-contract
description: >-
  Define, archive, and lock an explicit, measurable Visual Design System Contract (palette CSS
  tokens, typography hierarchy, App Shell layout geometry, status indicator restraint, RTL/LTR
  protection, and Zero-CDN asset rules) before implementing or upgrading UI waves.
---

# Dual-Office Visual Design Contract (`Design-First Alignment`)

Prevents UI waves from looking like cluttered "developer test harnesses" by establishing an unambiguous, calm visual contract (`ADR` + reference file + archived visual mockup) before coding.

## Step 1: Align Aesthetic Direction With the Product Owner
Confirm the exact tone and palette restraint upfront (asking once if unclear):
- **Recommended Industrial/SaaS Baseline (`60-30-10` or `98% Monochrome`):**
  - Neutral calm surfaces (`Warm Stone` `#F4F3EF` / `#EEEDE9` / `#FFFFFF` or `Zinc` `#FAFAFA` / `#FFFFFF` / `#F4F4F5`) with `1px` hairline borders (`#E4E2DC` or `#E4E4E7`) — zero heavy shadows, zero multi-color gradients, zero dark heavy sidebars.
  - **One decisive brand/action color** (e.g., matte carbon `#18181B` or single steel accent `#1E40AF`) used solely for the primary CTA, headings, and active underline (`2px`).
  - **Restrained status indicators:** crisp `6px` status dots (`approved`, `inspect/warning`, `blocked/error`) next to plain text — NO loud colored table headers or rainbow pill clutter.

## Step 2: Lock Measurable Tokens & Layout Rules (`research/design-system-reference.md`)
Document every rule concretely so frontend engineers cannot improvise conflicting styles:
1. **CSS Custom Property Tokens:** Explicit hex values for `--bg-canvas`, `--bg-sidebar`, `--bg-surface`, `--bg-active`, `--ink-primary`, `--ink-secondary`, `--ink-muted`, `--border-hairline`, and `--status-*`.
2. **Typography & RTL Safety:**
   - Prefer clean `400` (`Regular`) and `500` (`Medium`) weights; avoid excessive `700+ Bold`.
   - Enforce `tabular-nums` for KPIs, quantities, percentages, and dates.
   - **Arabic/RTL Rule:** NEVER apply `font-mono` or positive `letter-spacing` (`tracking-wide`) to Arabic text (breaks ligatures); restrict monospace codes/numbers inside `<span dir="ltr" className="inline-block font-mono tabular-nums">` rather than setting `dir="ltr"` on table cells (`<td>`).
   - Bundle all fonts & icons locally (`@fontsource/*`, `lucide-react`) — **Zero External CDNs**.
3. **App Shell & Simplicity Geometry:**
   - Sidebar (`230px–240px`) grouped into 3–6 domain areas + compact Top Bar (`48px–56px`) + underline sub-tabs (`40px`).
   - **Rule of One Primary CTA + Slide-Over Drawers:** NEVER stack create/edit forms above data tables. Show clean DataTables (`44px–48px` row height) with search/filter + ONE primary button opening a clean `Slide-Over Drawer`.
   - Unified KPI strip inside one bordered panel with `1px` vertical dividers + subtle monochrome sparklines.
   - Tablet/Mobile shopfloor views preserve the same tokens with `>= 44px` controls (`>= 52px` for glove-friendly pass/fail actions) and `0` horizontal overflow.

## Step 3: Archive Visual Reference & Record ADR
1. Generate or store the user-approved UI screenshot/mockup inside `<advisory>/research/assets/`.
   - If image generation is used (or prompts are provided for an external image generator), enforce flat front-view screenshot prompts (no tilted 3D laptop frames) specifying exact hex tokens and RTL layout.
   - Inspect generated mockups for brand-name typos (e.g., enforce exact spelling) and explicitly document any corrections in `design-system-reference.md`.
2. Append an explicit **Design System ADR** to `<advisory>/DECISIONS_LOG.md` referencing both `research/design-system-reference.md` and `research/assets/<mockup>`.
3. Generate a crisp **Executive Design Alignment Directive** block so the UI wave inherits every token, spacing, weight, and RTL rule verbatim.
