# Gap Analysis: PatangDori flow vs Khambhati Kites

Your routes already exist: index, categories, category.$slug, product.$slug, cart, checkout, order-confirmation, order-tracking, search, wishlist, profile, faq, shipping-policy, returns-refund-policy, privacy-policy, terms-conditions, contact-us, about-us, bulk-order, wholesale, kite-guide, festival-collections. (Checked route file names only, not their code.)

| PatangDori feature | Khambhati Kites | Suggested action |
|---|---|---|
| Guest checkout (login optional) | You have login modal + `requireAuth` middleware | Decide: allow guest checkout; make "create account" a checkbox at checkout. Check `createOrder` / `requireAuth` coupling. |
| Cart → Checkout (no extra steps) | cart.tsx, checkout.tsx | Keep 2 steps only; empty checkout → redirect to cart |
| AJAX add-to-cart on cards + "View cart" + sticky cart bar | CartSidebar exists | Add sticky mobile cart bar; button → "View cart" after add |
| Single shipping choice Free vs Express + ETA text | ? | Show both with price/ETA on cart and checkout |
| PIN code + state dropdown + optional GSTIN | ? | Add PIN first, GSTIN optional |
| Razorpay vs CCAvenue | Razorpay already built | Fine; add UPI-first copy + "100% secure" trust line |
| WhatsApp floating w/ page context | WhatsAppFloat exists | Prefill message with page title + URL; add link on product page |
| Static order tracking with courier links | order-tracking.tsx | Better: lookup by order ID + phone, fallback courier links grid |
| Category intro SEO copy, FAQ, JSON-LD | JsonLd component exists | Add intro text per category + home FAQ |
| Combo deals category | festival-collections, bulk-order | Add "Combo deals" nav entry |
| International = enquiry form | – | Add enquiry form on cart for non-India (optional) |
| Policy numbers (7-day return, 10-day refund) | policy pages exist | Align copy |
| Reviews only verified buyers | checkEligibility controller exists | Already ahead |
| Wishlist | exists | Already ahead (PatangDori has none) |
