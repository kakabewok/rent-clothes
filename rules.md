# Antigravity Workspace Rules — Qatiarent.com Revision

Read `PROJECT_SPEC.md` and `PLAN.md` before making edits. Follow the active milestone in `PLAN.md` step by step.

## Core Principles
1. **Strict Scope Discipline:** Only implement items listed in `PROJECT_SPEC.md` (12 revision items). Do not refactor unrelated modules or alter existing booking or payment flows unless required by a spec item.
2. **Small, Verifiable Steps:** Plan file/component changes before editing. After each step, summarize modified files, behavior changes, and any assumptions made.
3. **Safe Routing & Fallbacks:** Keep existing working routes intact where appropriate, and handle invalid slugs/IDs gracefully on the new Product Detail, Cara Pemesanan, and Syarat & Ketentuan pages.
4. **Layout & Responsive Checks:** Whenever enlarging fonts, highlighting buttons, switching to 4 category banner cards, or adjusting desktop container widths, verify alignment, spacing, and overflow across desktop and mobile views.
5. **Filter, Pagination & Filament Rules:**
   - Brand, Color, Type, and Size filters must be sorted A–Z, searchable, and support multi-select checkboxes.
   - Filament admin banner management must enforce or clearly handle the maximum limit of 4 category banner cards.
   - Remove/just comment the `"showing X to Y of Z result"` text below product pagination while preserving pagination controls.

## Handling Ambiguity
- Inspect existing codebase patterns (routing, React/Tailwind/Filament conventions) before introducing new patterns.
- If a detail is ambiguous (such as the exact destination of `Order Form` or existing banner schema), state the assumption explicitly in your summary and keep the implementation modular.