# Craft Standards

> Part of **dual-office v3.0** (formerly gemini-proof) by AKRAM-FOUAD

Working is the baseline; deliverables should also look deliberate and production-ready. **Priority 0:** if an existing repository has an established Design System, Design Contract (`ADR`), or brand guidelines, follow it strictly rather than overriding it. Otherwise choose Preset A or Preset B below before writing UI.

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

## Interface & Visual Design (Design-First Standard)

Lock CSS design tokens before building screens, then pick the matching aesthetic preset:

### Preset A — Calm Precision (Default for B2B, SaaS, Industrial, Dashboards, Arabic/RTL)
- **Color Restraint (`60-30-10` or Monochrome Neutral):** Quiet neutral surfaces (`1px` hairline borders, zero heavy shadows, zero dark-sidebar clutter unless explicitly requested), **one** decisive primary action/brand color, plus restrained semantic status indicators (`6px` status dots next to plain text — no rainbow header/badge clutter).
- **Layout Simplicity & Rule of One Primary CTA:** Never stack create/edit forms directly above data tables. Show clean, searchable DataTables (`44px–48px` row height) + **one** clear primary button opening a Slide-Over Drawer or Modal. Consolidate summary KPIs cleanly inside a bordered strip with `1px` vertical dividers.
- **On-Prem / Offline Zero-CDN Standard:** Bundle fonts (`@fontsource/*`) and SVG icons locally whenever targeting enterprise, On-Prem, air-gapped, or offline-resilient apps — zero external `<link>`/`<script>` CDNs.

### Preset B — Expressive / Consumer / Editorial (Marketing Sites, Consumer Apps, Portfolios)
- **Focused Visual Hierarchy:** Distinct hero focal point, expressive display typography paired with a crisp body font, deliberate accent gradients or photography, and purposeful motion — never sacrificing contrast, readability, or mobile layout stability.

### Shared Non-Negotiable UI Rules (Both Presets)
- **Accessibility & Contrast:** Body text contrast >= 4.5:1. Style hover, focus, active, and disabled states cleanly; keep keyboard focus visible. Touch targets >= 44 px (`>= 52px` on tablet/industrial shopfloor action buttons).
- **Typography, `tabular-nums` & Arabic/RTL Ligature Safety:** Prefer `400`/`500` weights for body copy; enforce `tabular-nums` for KPIs, numbers, percentages, and dates. For Arabic, bundle a real Arabic typeface (`IBM Plex Sans Arabic`, `Cairo`, `Tajawal`), set `dir="rtl"`, **NEVER** apply `font-mono` or positive `letter-spacing` (`tracking-wide`) to Arabic text (breaks cursive ligatures), and isolate Latin/numeric codes inside `<span dir="ltr" class="inline-block font-mono tabular-nums">` rather than setting `dir="ltr"` on table cells (`<td>`).
- **Complete States & Reload Persistence:** Design empty (with helpful next step), loading, error (next to its cause), and success states. Keep session, active tab/route, and pagination synced across `F5` reloads.
- **Purposeful Motion & Zero Raw Defaults:** `150-250 ms ease-out` transitions honoring `prefers-reduced-motion`; zero unstyled controls, filler copy, or emojis used as UI icons.
- **Multi-Viewport Live Check:** Inspect live at `375 px`, `768 px`, and `1280 px` (`RTL` & `LTR`) with zero horizontal overflow and zero console/network errors before reporting done.
