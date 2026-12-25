# Database Changelog

Newest first. One entry per change. See [README.md](README.md) for the rules.

## 2026-12-26 — Pack pricing values for kites
- **Migration:** migrations/2026-12-26_pack-pricing-defaults.sql
- **Why:** pack rule for the Kites category only: 40 kites per pack, ₹50 per 5 extra kites, 80 kites per box, ₹150 per extra box. Manja/firki stay price × qty.
- **Changes:** data only — kites get `min_wholesale_qty/step_price/box_qty/box_charge`; other categories get `step_price/box_qty/box_charge` cleared. (File edited before it was ever applied: first draft set all products.)
- **Applied:** yes (2026-12-26)

## 2026-12-26 — Pack pricing (MOQ, +5 kites, box charge)
- **Migration:** migrations/2026-12-26_pack-pricing.sql
- **Why:** a product's price covers `min_wholesale_qty` pcs in one box (delivery included). Buyers add kites in 5s at `step_price` each; every extra courier box of `box_qty` pcs adds `box_charge`.
- **Changes:** `products.step_price numeric`, `products.box_qty integer`, `products.box_charge numeric` (all nullable). A product is a "pack" when `min_wholesale_qty` and `step_price` are both set; otherwise price × qty as before. Pack order lines are saved in `order_items` as qty 1, price = line total, size = "45 kites".
- **Applied:** yes (2026-12-26)

## 2026-12-26 — Reviews without a product
- **Migration:** migrations/2026-12-26_reviews-product-optional.sql
- **Why:** one admin review can be about several kites, so the admin form no longer asks for a product.
- **Changes:** `reviews.product_id` is now nullable (null = general review). Still shown everywhere via `/api/reviews/all`; per-product queries simply don't include them.
- **Applied:** no — run the SQL in Supabase SQL Editor (adding a review fails until it is applied)

## 2026-12-26 — Review display order
- **Migration:** migrations/2026-12-26_reviews-sort-order.sql
- **Why:** admin Reviews tab ↑/↓ arrows choose which review shows first (home carousel + product pages).
- **Changes:** `reviews.sort_order int not null default 0` (+ index). Lists order by `sort_order` asc, then `created_at` desc. New admin reviews get `min(sort_order) - 1` so they appear first; `PUT /api/admin/reviews/order` renumbers all.
- **Applied:** no — run the SQL in Supabase SQL Editor (reviews won't load until it is applied)

## 2026-12-26 — Reviews tables
- **Migration:** migrations/2026-12-26_reviews-tables.sql
- **Why:** reviews API (`/api/reviews/*`) and admin Reviews tab (`/api/admin/reviews`) failed with "Could not find the table 'public.reviews'" — the tables were never created.
- **Changes:** new `reviews` (product_id → products, cascade; nullable user_id; rating 1–5; `source` user/admin; admin-settable `created_at`) and `review_images` (review_id → reviews, cascade). RLS on, no policies — backend service key only.
- **Applied:** yes (2026-12-26)

## 2026-12-05 — Admin role for admin panel
- **Migration:** migrations/2026-12-05_admin-role.sql
- **Why:** `/admin` (products + orders management) is gated by `app_metadata.role = 'admin'`.
- **Changes:** sets that flag on one auth user; no tables/policies changed. Admin writes go through backend `/api/admin/*` using the service key.
- **Applied:** no — create the admin user, then run the SQL with their email

## 2026-12-05 — Switch to guest checkout (no DB change)
- **Migration:** none.
- **Why:** login/signup UI was hidden behind `AUTH_ENABLED = false` (`src/config/features.ts`).
- **DB impact checked:** `orders.user_id` is already nullable and `/api/orders/create` + `/api/orders/track` accept guests (track works with order id + email), so no schema or policy change was needed.
- **Applied:** n/a

<!-- Template:
## YYYY-MM-DD — title
- **Migration:** migrations/YYYY-MM-DD_name.sql
- **Why:** …
- **Changes:** …
- **Applied:** yes/no (date)
-->
