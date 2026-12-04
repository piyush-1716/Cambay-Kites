# PatangDori.com – Page-by-Page Working

## Home
- H1: "Kite shop and manja shop online". 
- Sections in order: hero/promo banners (2 product-linked banners: "Beat Chinese Manja", "Starter pack of 10 kites") → category quick links (6/9/12/16 cord, Surati, Panda) → **Manja & dor** product row (12 products, Add to cart / Select options) → **Simple white thread** row → **Kites** row → **Kite flying accessories** row → International shipping banner → **Why PatangDori** (SEO copy: what is manja, India's first online kite shop, collection) → **FAQ** (9 vs 6 cord, shipping cost, what is charkhi, price change at checkout) → footer.
- Each product row has a "See all … →" link to its category. No login wall anywhere.

## Category page
- Title + short SEO description on top (e.g. "9 cord manja is the thread most kite flyers reach for…").
- "Showing 1–16 of 107 results", **sort dropdown** (default, popularity, rating, latest, price low→high, high→low), numeric pagination (`/page/N/`). No filter sidebar (sidebar only holds mini cart dock).
- Card: image, SALE badge, name, strike-through old price + new price, "Price Including GST", button.
  - Simple product → **Add to cart** (AJAX, button turns into "View cart" link, header cart count updates, bottom cart dock appears).
  - Variable product → **Select options** (goes to product page).
- Product can belong to many categories at once (e.g. 1-reel + 9-cord + All India Tournament + Export Quality + Super Special) → one product appears in several listings.

## Product page
- Breadcrumb: Home / Shop / <category> / <product>.
- Gallery (2+ images), title, price (sale + "Price Including GST"; variable shows range ₹825–₹1,523), short description, stock status ("In stock"), **"Need help? Contact us via WhatsApp"** link, quantity + Add to cart, SKU, categories.
- Variable: dropdown (e.g. Weight 500g/250g) → price/stock updates via JS, "Clear" link.
- Tabs: Description | Additional information | Reviews (0). Reviews only by logged-in buyers.
- Related products (4). JSON-LD product schema.
- After add-to-cart: stays on page, notice "“X” has been added to your cart. View cart" (no redirect).

## Cart (`/cart/`)
- Top link: "Ordering from outside India? Click here for international orders" → popup WPForms enquiry (name, country, phone, email, what to order) – because checkout is India only.
- Line: image, name, old/discount price, − qty +, line total, **"Save ₹210"** message.
- Totals: **Add coupons**, Shipping = FREE (text explaining 4–12 working days; metro Gujarat/Rajasthan 2–4), Estimated total, **Proceed to Checkout**.
- Empty cart: message + "New in store" product suggestions.
- `/checkout/` with empty cart redirects to `/cart/`.

## Checkout (`/checkout/`) – guest allowed
Fields: First/Last name, Email, Country (India fixed), **PIN code**, Street, Apartment, Town/City, State (dropdown), Phone, **GSTIN (optional, B2B invoice)**, "Create an account?" checkbox, "Ship to a different address?", Order notes. A "Returning customer? Login" link at top.
Order summary: item × qty, subtotal (incl. tax), **shipping method radio**: Free Shipping (4–12 days) / Express ₹147 (2–7 days), total "Inclusive of all taxes (₹33 GST)".
Payment: single method **CCAvenue** (UPI/cards/netbanking/wallets), "100% secure" trust text, privacy note, button **Proceed to Pay** + "Free delivery across India".
Flow after pay: redirect to CCAvenue → return → Order received page → emails (order confirmation; later "Your PatangDori.com order is shipped" with courier + tracking ID) + WhatsApp message.

## My account (`/my-account/`)
- Not logged in: only a login form (username/email + password, remember me, lost password). Registration is NOT offered here – account is created at checkout via checkbox (or auto).
- Logged in (standard Woo): Dashboard, Orders, Addresses, Account details, Logout. 

## Order tracking
- Static instructional page – NOT a form. 3 steps: get tracking ID (email + WhatsApp within 24–48h) → open courier website → paste ID. Grid of courier links: DTDC, India Post, Delhivery, Blue Dart, XpressBees, Shadowfax, Ekart, Trackon, etc. Help line (WhatsApp/email, Mon–Sat 10–7). "View my orders" → My account.

## Customer help / Contact / Policies
- **Customer help**: accordion FAQ (delivery time, create account, change address, tracking, card storage, GST, international, multi-package).
- **Contact**: WhatsApp, email, registered office address, social links, mini-FAQ (delivery, returns, change address, tracking, international). No contact form – WhatsApp-first.
- **Shipping & returns**: Free India shipping (economy 4–8 days, express 2–5, metro 1–2), international charged by size, **7-day return**, refund in 10 business days, damaged = free replacement with photo same day.
- **International**: WhatsApp quote page; checkout is India-only.
- **About**: founder story, trusted since 2009, direct from Bareilly manja makers.
- **Blog**: list of long SEO posts (festival, manja guide, paper kites).

## Search
- FiboSearch AJAX autocomplete in header: suggestions group categories + products (`?wc-ajax=dgwt_wcas_ajax_search&s=…`). Enter → `/?s=term&post_type=product` results page (same grid, sort, pagination).
