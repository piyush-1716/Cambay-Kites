# Database Changelog

Newest first. One entry per change. See [README.md](README.md) for the rules.

## 2027-01-02 — Product position (manual order)
- **Migration:** migrations/2027-01-02_product-position.sql
- **Why:** the owner picks which products show first on the home and category pages.
- **Changes:** `products.position` (`int`, nullable, > 0). Numbered products show first (1 = top), the rest newest first. Run before deploying, or saving a position fails.
- **Applied:** yes (2027-01-02, per owner)

## 2027-01-02 — Private packed / couriered ticks on orders
- **Migration:** migrations/2027-01-02_order-packed-couriered.sql
- **Why:** the owner tracks which orders are packed and handed to the courier, apart from the order status customers see.
- **Changes:** `orders.packed_at` and `orders.couriered_at` (`timestamptz`, nullable). `orders` is backend-only, and the public order queries list their columns, so customers never get them. Run before deploying, or ticking fails.
- **Applied:** yes (checked 2027-01-02: both columns exist)

## 2026-12-30 — Hide a product from the home page only
- **Migration:** migrations/2026-12-30_show-on-home.sql
- **Why:** the owner wants the home page to show unique products, without removing similar ones from the shop.
- **Changes:** `products.show_on_home boolean not null default true`. Only the home page shelves read it. Run before deploying, or saving a product in Admin fails.
- **Applied:** yes (checked 2026-12-30: the column exists)

## 2026-12-30 — Manja options (length and cord)
- **Migration:** migrations/2026-12-30_manja-options.sql
- **Why:** one manja product sells in several lengths and cords, each with its own price.
- **Changes:** `products.variants jsonb` (nullable), a list of length, cord and price. `products.price` holds the lowest one. The chosen option is saved in `order_items.size`. Run before deploying, or checkout and search fail.
- **Applied:** yes (checked 2026-12-30: the column exists and has manja options)

## 2026-12-29 — Kite costs by size
- **Migration:** migrations/2026-12-29_kite-costs-by-size.sql
- **Why:** the owner gave one cost range per kite size.
- **Changes:** data only — `product_costs` for every product sized 27 (₹6-7), 30 (₹10-12), 34 (₹12-20) and 42 (₹25-30). Existing order lines without a cost took these values.
- **Applied:** yes (2026-12-29, via API)

## 2026-12-29 — Costs for the profit calculator
- **Migration:** migrations/2026-12-29_profit-costs.sql
- **Why:** the shop owner wants to see profit per order.
- **Changes:** new private table `product_costs` (cost range per kite/piece); `order_items.cost_min/cost_max` (filled by triggers); `orders.courier_cost`. Run before deploying the backend, or the admin Products and Orders lists fail.
- **Applied:** yes (2026-12-29; checked through the API)

## 2026-12-29 — Admin note on order items
- **Migration:** migrations/2026-12-29_order-item-admin-note.sql
- **Why:** the shop owner wants to write a packing note against each item in an order.
- **Changes:** `order_items.admin_note text` (nullable). Only the admin API reads or writes it. Run before deploying the backend, or the admin Orders list fails.
- **Applied:** yes (2026-12-29; checked through the API)

## 2026-12-27 — Product spelling fixes
- **Migration:** migrations/2026-12-27_product-spelling.sql
- **Why:** "Khambati", "uniqe" and "Multcolor" showed on the shop.
- **Changes:** data only — corrects those words in `products.title` and `products.description` (products 8, 10, 18, 26). Slugs and links stay the same.
- **Applied:** yes (2026-12-27; no typos left on the live site)

## 2026-12-27 — SECURITY: close public access to orders and customer data
- **Migration:** migrations/2026-12-27_lock-down-orders.sql
- **Why:** security audit. With the public (anon) key, anyone could read every order (names, phones, addresses), change any order's `total` or `status`, insert already-"confirmed" orders and add items to orders, all without going through the backend.
- **Changes:** drops every RLS policy on `orders`, `order_items`, `payment_attempts`, `customers`, `contact_submissions`, `special_inquiries`, `discount_codes`, `wholesale_tiers`, `users_legacy`; RLS stays on, so only the backend (service key) can use them. The shop never reads these tables directly, so nothing else changes.
- **Do not re-run** the old scripts in `sql queries/` (e.g. `cambay_kites_setup.sql`): they create the unsafe policies again.
- **Applied:** yes (2026-12-27; retested with the public key: 0 orders readable, writes blocked)

## 2026-12-27 — Compressed product and review photos
- **Migration:** migrations/2026-12-27_compress-images.sql
- **Why:** heavy PNG photos slowed pages and used up the storage download allowance (35.9 MB → 3.9 MB).
- **Changes:** data only — 78 WebP copies (max 1000 px, cached 1 year) uploaded to the `products` bucket; 30 `products`, 48 `product_images` and 1 `review_images` rows now point at them. Originals kept in storage. Undo: `python image-backup/compress.py undo` (from the Kite folder).
- **Applied:** yes (2026-12-27, via API; all live images checked)

## 2026-12-27 — Kite sizes as plain inches
- **Migration:** migrations/2026-12-27_kite-size-inches.sql
- **Why:** all kite sizes are inches; the shop shows "27 inch", so `kite_size` stores just the number.
- **Changes:** data only — strips a trailing "inch"/"Inch"/"inches"/`"` from `products.kite_size` ("27 inch" → "27"). Admin saves now strip it too.
- **Applied:** yes — live sizes checked 2026-12-26, all plain numbers

## 2026-12-27 — Drop box pricing columns
- **Migration:** migrations/2026-12-27_drop-box-columns.sql
- **Why:** the per-box charge was replaced by one flat delivery & packing charge per order.
- **Changes:** drops `products.box_qty` and `products.box_charge`.
- **Applied:** no — run **after** the 2026-12-27 backend is live (the older backend still selects these columns)

## 2026-12-27 — Store settings + kites sold 20 at a time
- **Migration:** migrations/2026-12-27_store-settings.sql
- **Why:** flat delivery & packing charge (₹200), whole-cart minimum (100 kites) and contact details (phone, WhatsApp, email, address) are edited in Admin → Settings and shown live without a redeploy.
- **Changes:** new one-row table `store_settings` (id = 1; `delivery_charge`, `min_order_kites`, `phone`, `whatsapp`, `email`, `address`, `updated_at`), RLS on with no policies (backend service key only); public read via `GET /api/settings`, write via `PUT /api/admin/settings`. Kites get `min_wholesale_qty = 20`; `price` is now the kites-only price for those 20 (prices updated by hand in Admin). Orders now store the delivery charge in `orders.shipping`.
- **Applied:** yes — checked 2026-12-26 (settings row and 20-kite minimum are live)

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
