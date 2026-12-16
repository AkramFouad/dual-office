# Dual-Office changelog

## v3.0.1

- Unified the installation guides, project instructions and skill references.
- Standardized advisory shell configuration on `DUAL_OFFICE_READONLY_DIR`. Set it explicitly before starting a review. Use host permissions for filesystem isolation.
- Extended the relative-path read-only regression test to both Antigravity and Gemini CLI payloads.

## v3.0.0

- Added a runnable HTTP example with a repeatable HOLD and APPROVED review.
- Introduced separate shell hook configurations for Antigravity and Gemini CLI.
- Made missing required checks block approval.
- Added reversible installations, browser smoke checks and automated plugin validation.
