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