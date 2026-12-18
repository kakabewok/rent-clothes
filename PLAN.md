# PLAN.md — Qatiarent.com Revision

## Milestone 1: Repo Audit, Routing & Dedicated Pages 
- [x] Audit existing routes, controllers, React components, and base layout in `qatiarent.com`.
- [x] Create a dedicated route and page for **Product Detail** (migrate modal content, ensure clean URLs and safe handling for missing/invalid items).
- [x] Create dedicated routes and pages for **Cara Pemesanan** and **Syarat & Ketentuan** (replace navbar modal triggers).
- [x] Verify back-navigation and catalog query/filter state retention.

## Milestone 2: Navbar, Schedule Modal Header & Category Banner + Filament 
- [x] Highlight the **Cek Jadwal** button in the navbar (desktop and mobile menus).
- [x] Replace the **Order** icon in the navbar with an **Order Form** button wired to the intended booking destination.
- [x] Update the **Cek Jadwal** modal header title to **Cek Jadwal Ketersediaan**.
- [x] Create the model/migration (if needed) and **Filament Resource/Page** to manage category banner cards (enforce/handle a maximum of 4 items).
- [x] Replace the main slider banner with a layout of up to **4 category banner cards**.

## Milestone 3: Multi-Select Filters + Search + A–Z Sort & Catalog Cards 
- [x] Implement A–Z sorting, per-filter search inputs, and multi-select checkboxes for **Brand**, **Color**, **Type**, and **Size**.
- [x] Test multi-attribute filter combinations (e.g., multiple brands + multiple sizes + availability filter).
- [x] Update category badge styling (such as *"New Arrival"*) on product cards for stronger visual highlight.
- [x] Increase the font size of product type labels (such as *"Hijab Friendly"*) on product cards.
- [x] Remove the *"showing 25 to 48 of 231 result"* text below product pagination.

## Milestone 4: Desktop Fit Layout, Typography & Final QA 
- [x] Tune container max-widths/grids so desktop screens fit cleanly with balanced side margins.
- [x] Increase requested font sizes, including product descriptions on the product detail page.
- [x] Run end-to-end QA on desktop and mobile viewports, check console/network errors, and prepare staging/deployment.

## Milestone 5: Product Detail Swipe Gallery & Font Pairing Refinement
- [x] Add left/right swipe gallery navigation on the **Product Detail** preview images, including small left/right arrow controls and touch/swipe gesture support on touchscreens.
- [x] Apply **Cormorant Garamond** across the global/base font stack while refining font pairing rules as requested.
- [x] Update **Product Card** typography: use **Cormorant Garamond** for headings and product titles, and **DM Sans** for body text.
- [x] Verify touch swipe responsiveness, arrow controls, and font rendering/legibility across desktop and mobile viewports.

## Milestone 6: Reference Screenshot Visual Redesign (Responsive)
> **Agent Instruction:** Inspect every reference image in `docs/ref/` listed below before editing code. Focus on visual design alignment (layout, hierarchy, spacing, borders, colors, and component styling) while keeping existing working functionality intact, and ensure every component is fully responsive across desktop and mobile viewports.

- [x] **Redesign Filter Box (`docs/ref/new-filter-box.png`):** Inspect the screenshot and update the filter box visual design (layout, spacing, borders/radius, search input, checkbox styling, and A–Z filter groups) while preserving existing multi-select and filtering behavior and ensuring responsive behavior across screen sizes.
- [x] **Redesign Note Box (`docs/ref/new-note-box.png`):** Inspect the screenshot and update the note box visual styling, hierarchy, and spacing for desktop/non-mobile views without breaking existing content or functionality.
- [x] **Redesign Note Box — Mobile Version (`docs/ref/new-note-box-mobile-ver.png`):** Inspect the mobile screenshot and adjust the note box layout, spacing, and typography specifically for mobile viewports so it stays responsive and cleanly aligned with the mobile reference.
- [x] **Redesign Pop-Up Cek Jadwal (`docs/ref/new-pop-up-cek-jadwal.png`):** Inspect the screenshot and update the **Cek Jadwal Ketersediaan** pop-up/modal design (layout, spacing, header/controls, and visual polish) while maintaining responsive viewport fit and existing schedule-checking behavior.
- [x] **Redesign Form Order (`docs/ref/new-form-order.png`):** Inspect the screenshot and update the order form visual design (field layout, spacing, labels, buttons, and container styling) while keeping form submission/validation intact and responsive on desktop and mobile.
- [x] **Responsive & Visual Parity QA:** Compare all five updated components side-by-side against their `docs/ref/*.png` screenshots across desktop and mobile widths, checking for overflow, alignment drift, or regressions in existing features.

## Milestone 7: Product Detail Availability Calendar Bug Fix
- [ ] Fix calendar grid date generation on the **Product Detail** availability calendar so full months (including 6-week months like December 2026 and all dates through the end of the month) render completely without missing or truncated days.
- [ ] Fix low-contrast / washed-out text colors on calendar day numbers and weekday headers (`Sen`–`Min`) so dates and availability states (`Available` vs. `Full Booked`) remain clearly legible.
- [ ] Verify date formatting/timezone consistency and test across multiple months (28/30/31-day months and 5- vs. 6-row layouts) on both desktop and mobile viewports.

## Milestone 8: Web Performance Optimization
> **Strict Rule:** Do **NOT** alter the visual design, layout, spacing, colors, or typography at all if avoidable. All optimizations must be strictly under-the-hood (loading strategy, asset delivery, bundling, and caching) while keeping exact visual parity.
>
> **Baseline Audit (`staging-qatiarent.shop`, 2026-12-18):**
> - **Mobile Score:** 66/100 (measured `2026-12-18 13:50:17`) — Speed Index: **8.1s**, Largest Contentful Paint (LCP): **5.0s**, First Contentful Paint (FCP): **3.4s**, Total Blocking Time (TBT): **110ms**, Cumulative Layout Shift (CLS): **0.049**.
> - **Desktop Score:** 85/100 (measured `2026-12-18 13:49:26`).
> - **Target:** Push Mobile score and Desktop score into the green zone (90+) where feasible, prioritizing LCP, Speed Index, and FCP reductions with **zero visual changes**.

- [x] **LCP & Hero/Catalog Image Optimization:** Audit above-the-fold media (category banner cards, product detail preview, catalog cards), apply proper responsive sizing (`srcset`/dimensions), modern formats/compression, `fetchPriority="high"` on LCP image, and lazy-loading below-the-fold assets without changing rendered image dimensions or crop.
- [x] **Font Loading Optimization (Cormorant Garamond & DM Sans):** Preload critical font weights, use `font-display: swap`, and trim unused weights/subsets to reduce FCP and Speed Index bottlenecks while keeping the exact same rendered fonts.
- [x] **JS/CSS Bundle & Hydration Trim:** Code-split heavy modals/calendars/gallery components, defer non-critical scripts, and eliminate render-blocking assets while keeping TBT low (`<= 150ms`).
- [x] **Layout Stability & Caching:** Preserve CLS (`<= 0.05` / green), reserve explicit aspect ratios matching current UI dimensions, and verify HTTP cache/compression headers on staging.
- [ ] **Re-Benchmark & Visual/Regression QA:** Re-run mobile and desktop performance tests on `staging-qatiarent.shop`, record before/after metrics, and confirm zero visual changes plus all routes, filters, swipe gallery, and availability calendar still work properly.