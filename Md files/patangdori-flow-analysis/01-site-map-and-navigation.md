# PatangDori.com – Site Map & Page Linking

Analysed: 2026-12-05. Stack: **WordPress + WooCommerce + Kadence theme + Elementor**. 
Plugins seen: FiboSearch (ajax-search-for-woocommerce), Flexible Shipping, CCAvenue gateway, WPForms, AIOSEO Pro, Jetpack, Facebook for WooCommerce, Google Listings & Ads.

## 1. Page inventory

| Page | URL | Purpose |
|---|---|---|
| Home | `/` | Hero + featured categories + product rows + SEO copy + FAQ |
| Category (parent) | `/product-category/manja-glass-coated-cotton-thread-manjha-dori/` | "Kite Flying Thread" parent; has child cats |
| Category (child) | `/product-category/9-cord-manja/`, `/6-cord/`, `/12-cord-manja/`, `/16-cord/`, `/surati-manja/`, `/900-meters-1-reel/`, `/3000-yards-3-reel/` … | Product grid, 16/page, paginated |
| Kites parent | `/online-kite-manja-patang-shop/` | "Kite-Patang" parent |
| Kite child cats | `/small-medium-kites-patang/`, `/addhi-patang-half-sheet-kite/`, `/maidani-pauna-kites/`, `/big-kites-large-kites/`, `/fancy-kites/`, `/kite-paper-bamboo-sticks/` | |
| Accessories | `/product-category/kite-flying-accessories/`, `/white-thread-reel/`, `/charkhi-firki-spool-empty/`, `/color-thread/` | |
| Combos / bulk | `/product-category/combo-deals/` (5 products) | Festival combos & bulk orders |
| Product | `/product/<slug>/` | Simple or variable product |
| Search results | `/?s=panda&post_type=product` | 16/page, same grid as category |
| Cart | `/cart/` | |
| Checkout | `/checkout/` | Guest checkout allowed |
| My account | `/my-account/` | Login only (plain WooCommerce form) |
| Order tracking | `/order-tracking/` | Static: courier-site links, NOT order lookup |
| Customer help | `/customer-help/` | FAQ |
| Contact | `/contact-us/` | WhatsApp, email, address, mini-FAQ |
| About | `/about-us-2/` | Founder story, trust since 2009 |
| Shipping & returns | `/shipping-returns/` | |
| Refund policy | `/return-and-refund-policy/` | |
| Privacy | `/privacy-policy/` | |
| Terms | `/contact-us/terms-conditions/` | (nested under contact-us) |
| International shipping | `/shipping-options-for-international-orders/` | WhatsApp quote page + form |
| Blog | `/patang-blog/` | SEO articles (Sankranti, manja guide) |

## 2. Navigation

**Header (top bar):** logo → Home | Kite Flying Thread (mega-menu) | Simple White Thread | Kite-Patang (mega-menu) | Kite Flying Accessories | About Us | Blog; plus search box, My account, cart icon with item count + total.
  
**Mega-menu "Kite Flying Thread":** 6 Cord, 9 Cord, 12 Cord, 16 Cord, Surati Manja, 1 Reel (900 yd), 3 Reel, 6 Reel 123 → "Shop all Kite Flying Thread →".
**Mega-menu "Kite-Patang":** Small–Medium, Big, Fancy, Kites for Decoration (= a search `?s=decoration+kite`), → "Shop all".
**Mega-menu "Accessories":** Kite Bag, Saddi, Empty Spool, Colored Thread, Kite Making Sticks.
**Mobile drawer** repeats the same + Festival Combos & Bulk, Track My Order, My Account/Login, Contact, Blog, WhatsApp help card.

**Footer columns:** Kite Flying Thread cats · Kites cats · Customer service (Track order, Customer help, About, International shipping, Shipping & returns, Privacy, T&C, Refund) · contact (WhatsApp, email, FB/IG/YouTube).

**Floating:** WhatsApp "Chat with us" button on every page (message pre-filled with the page title + URL!).
**Sticky bottom cart dock** (`pdc-dock`) appears after first add-to-cart.

## 3. Link graph (who links to whom)

```
Home ─┬─ category tiles/menus ──► Category ──► Product ──► Cart ──► Checkout ──► CCAvenue ──► Order received
      ├─ featured product cards ─────────────► Product
      ├─ promo banners (Maharana manja, Starter pack) ─► Product
      ├─ "See all …" links ─► Parent category
      ├─ International shipping banner ─► /shipping-options…
      └─ Blog / About / Contact / policies (footer)

Category ─► sub-category, pagination (/page/2/), sort, Product, Add-to-cart (ajax) ─► "View cart"
Search (header, autocomplete) ─► Product / Category suggestion / Search results page
Product ─► breadcrumb (Home/Shop/<category>/<product>), related products (4), category links in meta, WhatsApp help link
Cart ─► Checkout | "Click here for international orders" (popup form)
Order tracking ─► courier sites | My account | WhatsApp
Every page ─► WhatsApp
```
