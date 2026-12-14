# PROJECT_SPEC.md — Qatiarent.com Revision (December 11, 2026)

## 1. Project & Commercial Overview
- **Target Application:** `qatiarent.com` (attire rental catalog and booking flow—such as dresses, kebaya, and pengajian dresses—with a Filament admin panel).

## 2. Revision Scope (12 Core Items)

### A. Routing & Dedicated Pages
1. **Product Detail Page:** Convert product details from a pop-up modal into a dedicated page / route (supporting direct URL access and returning to the catalog while preserving filter state where applicable).
2. **Navbar Info Pages:** Convert the modals triggered by **Cara Pemesanan** (How to Order) and **Syarat & Ketentuan** (Terms & Conditions) in the navbar into separate dedicated pages / routes.

### B. Navbar, Header & CTA
3. **Highlight "Cek Jadwal" Button:** Visually highlight the **Cek Jadwal** button in the navbar so it stands out from standard navigation links.
4. **"Order Form" Button in Navbar:** Replace the **Order** icon in the navbar with a button labeled **Order Form** (ensure its route/action/target aligns with the ordering flow).
5. **"Cek Jadwal" Modal Header Title:** Update the header title inside the **Cek Jadwal** modal to **Cek Jadwal Ketersediaan**.

### C. Category Banner & Filament Admin
6. **Category Banner (Max 4 Cards):** Replace the main slider banner with a maximum of **4 category banner cards** (clicking a card navigates to the matching category/catalog view).
7. **Filament Admin Menu / Resource:** Add a menu in the Filament admin panel to create, edit, and manage category banner cards (enforcing/handling a maximum of 4 cards).

### D. Product Catalog, Filters & Pagination
8. **Multi-Select Filters, Search & A–Z Sort:** Apply to **Brand**, **Color**, **Type**, and **Size**:
   - Alphabetical option sorting (A–Z).
   - Search input inside each filter group.
   - Multi-select checkboxes (allowing multiple values per attribute and combining across attributes).
9. **Product Card Category Badge:** Change the category badge color (such as *"New Arrival"*) on product catalog cards so it is more prominent/highlighted.
10. **Product Type Label Size:** Increase the font size of the product type label (such as *"Hijab Friendly"*) on product catalog cards.
11. **Remove Pagination Summary Text:** Comment the *"showing 25 to 48 of 231 result"* text below the product catalog pagination while keeping page navigation intact.

### E. Layout & Typography
12. **Desktop Fit & Larger Font Sizes:**
    - Adjust container/grid widths so the layout fits better on desktop screens and reduces excessive empty space on the left and right margins.
    - Increase selected font sizes, including the product description on the product detail page.

## 3. Agent Guardrails
- Do not modify unrelated business flows, booking/payment logic, or database schemas unless required by a revision item.
- Verify both desktop and mobile responsiveness after increasing font sizes, highlighting buttons, changing banners, or widening containers.
- Keep UI/component changes and filter/Filament changes cleanly scoped per step so they are easy to review.