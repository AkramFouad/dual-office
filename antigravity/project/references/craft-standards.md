# Craft Standards

> Part of **gemini-proof v2.0** by AKRAM-FOUAD

Working is the baseline; deliverables should also look deliberate and production-ready. In an existing project, match its established conventions and design system first (if a Design Contract or `ADR` exists, enforce it strictly). Use these standards for new projects or where no design system exists.

## Code Craft

- **Organize by responsibility:** Keep entry points thin. Place core logic in small, pure, testable functions; push side effects (network, storage, DOM, filesystem) to the edges.
- **Domain naming:** Name symbols after domain concepts (`invoiceTotal`, `reservedSeats`), never `data`, `tmp`, `res2`, or `handleClick2`.
- **No magic values:** Centralize constants and config at the top of the file or in a dedicated config module, commenting non-obvious constraints.
- **Flat, short functions:** Aim for ~30 lines or fewer; prefer early returns over deep nesting.
- **Validate at boundaries:** Check inputs where they enter. Return user-friendly error messages paired with developer diagnostics; never swallow errors.
- **Intentful comments:** Start files with a one-line purpose comment; explain *why*, not *what*.
- **Consistent formatting:** Use the project's linter/formatter, or establish one clean style across a new project.

## New Project Structure

- **Conventional layout:** `README.md`, `src/` (or framework standard), `tests/`, separated config, `.env.example` (if secrets exist), and `.gitignore`.
- **README answers 4 questions:** What it is, how to run it, how to test it, and where key files live.
- **Single-command ergonomics:** One command to run, one to test, both verified from a clean start.
- **Real sample data:** First run displays meaningful domain content, never an empty shell or lorem ipsum.

## Interface & Visual Design (Design-First Calm Standard)

- **Design Contract & Tokens First** (CSS variables / theme tokens locked before building screens):
  - **Calm Color Restraint (`60-30-10` or Monochrome Neutral):** Quiet neutral surfaces (e.g., Warm Stone or Zinc light palette with `1px` hairline borders, zero heavy shadows, zero dark-sidebar clutter unless explicitly requested), **one** decisive primary action/brand color (e.g., matte `#18181B` or single accent `#1E40AF`), plus restrained semantic status indicators (`6px` status dots next to plain text — no rainbow badge or colored header clutter). Body text contrast >= 4.5:1.
  - **Typography & `tabular-nums`:** Prefer clean `400` (`Regular`) and `500` (`Medium`) weights; reserve `600/700` strictly for primary numbers/titles. Enforce `tabular-nums` for KPIs, quantities, percentages, and dates. For Arabic, bundle a real Arabic typeface (`IBM Plex Sans Arabic`, `Cairo`, `Tajawal`) and set `dir="rtl"`.
  - **Arabic / RTL Ligature Protection:** NEVER apply `font-mono` or positive `letter-spacing` (`tracking-wide`) to Arabic text (it breaks cursive letter connections). Isolate Latin/numeric codes inside `<span dir="ltr" class="inline-block font-mono tabular-nums">` rather than setting `dir="ltr"` directly on table cells (`<td>`).
  - **On-Prem / Offline Zero-CDN Standard:** Bundle fonts (`@fontsource/*`) and SVG icons locally whenever targeting enterprise, On-Prem, air-gapped, or offline-resilient apps — zero external `<link>`/`<script>` CDNs.
- **Layout Simplicity & Rule of One Primary CTA:**
  - Never stack create/edit forms directly above data tables. Show clean, searchable DataTables (`44px–48px` row height) + **one** clear primary button opening a Slide-Over Drawer or Modal.
  - Consolidate summary KPIs cleanly inside a bordered strip with `1px` vertical dividers rather than scattered heavy cards.
- **Complete states:** Design empty (with helpful next step), loading, error (placed next to its cause), and success states. Keep session, active tab/route, and pagination state synced in URL/storage across `F5` reloads.
- **Interactive polish:** Style hover, focus, active, and disabled states. Keep keyboard focus visible. Touch targets >= 44 px (`>= 52px` on tablet/industrial shopfloor action buttons).
- **Purposeful motion:** 150-250 ms `ease-out` for feedback and transitions; honor `prefers-reduced-motion`.
- **Responsive check:** Inspect live at `375 px`, `768 px`, and `1280 px` with zero horizontal overflow, zero overlapping elements, and clean console/network logs.
- **Avoid raw defaults:** No unstyled browser controls, default blue links, filler copy, or emojis used as UI icons (use one consistent inline SVG icon set).
- **Finish test:** Review actual desktop, tablet, and mobile screenshots in both LTR and RTL (if applicable) before reporting done.
