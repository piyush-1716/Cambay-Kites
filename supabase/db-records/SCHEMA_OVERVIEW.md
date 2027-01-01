# Schema Overview

Reconstructed from the SQL scripts in the repo on 2026-12-05 — **not compared against the live database**. 
Most complete scripts: `../../sql queries/cambay_kites_setup.sql` and `../../sql queries/database schema.sql`. Verify against Supabase before relying on column details, then keep this file updated via the changelog.

| Table | Purpose | Notes |
|---|---|---|
| `categories` | Product categories | has `available`, `home` (show on home) |
| `products` | Catalogue | `slug`, `price`, `available`, `show_on_home` (false = off the home page only), `position` (1 = shown first; null = newest first), `bestseller`; pack pricing: `min_wholesale_qty` (kites in price, min per design), `step_price` (per 5 extra kites); manja: `variants` (list of length, cord, price; `price` = the lowest); `box_qty`/`box_charge` dropped 2026-12-27 |
| `store_settings` | One row (id = 1) edited in Admin → Settings | `delivery_charge` (flat, per order), `min_order_kites` (whole cart), `phone`, `whatsapp`, `email`, `address`; RLS on, backend-only; added 2026-12-27 |
| `product_images` | Extra gallery images per product | |
| `orders` | One row per order | billing fields, `subtotal/shipping/total`, `status`, `payment_*`; **`user_id` nullable → guest orders allowed**; `email` optional at checkout (saved as `''`); `phone` = 10 digits, used for order tracking; `packed_at`/`couriered_at` = the shop's private ticks, never sent to customers |
| `order_items` | Line items | snapshot of title/price/qty/size; `admin_note` = shop's private note; `cost_min/cost_max` = private cost per piece at order time |
| `product_costs` | Shop's private cost per kite/piece | backend only; `orders.courier_cost` = courier and packing paid |
| `payment_attempts` | Each Razorpay attempt | linked to `orders` |
| `profiles` / `users` / `customers` / `users_legacy` | User data (auth-related) | only used when login is enabled |
| `reviews` / `review_images` | Reviews shown (mixed, all products) on product pages | created 2026-12-26; `source` = user (verified buyer, needs login) or admin (added in /admin, can backdate `created_at`, not shown to customers); `sort_order` = admin display order (lower first); `product_id` nullable (null = general admin review); RLS on, backend-only |
| `contact_submissions` | Contact form | |
| `special_inquiries` | Special/bulk enquiries | |
| `wholesale_tiers`, `discount_codes` | Pricing helpers | |
| `carts` / `cart_items` | Saved carts | |
| `stones`, `product_stones` | Legacy (GajananGems) | likely unused |

Edge function: `../functions/send-order-email`.

## Access rule
Orders, order items, payment attempts, customers and form submissions are **backend-only**: RLS on with no policies (migration 2026-12-27_lock-down-orders). Never add an anon/public policy to them; the anon key is visible to every visitor.

## Order status flow
`payment_pending → (paid/confirmed) → shipped → delivered`, or `payment_failed` / `payment_cancelled`. Client may only set the last two; paid status is set by the server after payment verification.
