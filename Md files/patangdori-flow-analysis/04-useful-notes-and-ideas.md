# Useful Findings & Ideas to Copy

## Conversion / UX
1. **Guest checkout + optional account creation** (checkbox) – lowest friction.
2. **AJAX add-to-cart on listing cards**, button morphs to "View cart", sticky bottom cart bar with count/total.
3. **WhatsApp everywhere**: floating button with pre-filled page context, product-page help link, contact-first support, tracking-issue help. Huge for Indian buyers.
4. **Price display**: strike MRP + sale + "Incl. GST" + "Save ₹210" in cart.
5. **Shipping clarity** on cart & checkout: Free (4–12 days; metro 2–4) vs Express with price. 
6. **PIN code first** in address; state dropdown with all Indian states/UTs.
7. **GSTIN optional field** for B2B invoices.
8. **Trust microcopy** on payment: "100% secure", "Instant confirmation", "Free delivery across India".
9. Cart empty state shows "New in store" products instead of a dead end.
10. Variable products: "Select options" on card, price range shown (₹825–₹1,523).
11. Product in **multiple categories** (type, strength, brand, "All India Tournament", "Export Quality") → multiple browse paths.

## Content / SEO
- Category pages have 1–3 paragraphs of intro copy above the grid.
- Home has long "Why us / what is manja" copy + FAQ block (rich-result friendly) + JSON-LD product schema.
- Blog with festival-timed posts (Makar Sankranti / Uttarayan).
- robots.txt blocks `?add-to-cart=` URLs; XML sitemap split (post/page/product…).
- Hindi/Gujarati words in product titles ("पौनी पतंग", "અડધિયાં પતંગ", "સુરતી માંજો") for local search.
- Trust story page ("since 2009", founder, direct from Bareilly makers).

## Policies (copy-ready facts)
- 7-day return, refund ≤10 business days, damaged → free replacement with same-day photo, replacement ≤7 business days.
- Used kites/manja not exchangeable. Address change allowed before dispatch. Dispatch 24–48h.
- Card data never stored (gateway only). GST for India, none for international.

## Weak points (do better)
- **Order tracking is only static** – no order-ID lookup; customer must visit courier site. You can build real tracking by order ID + phone/email.
- No wishlist, no reviews (0 reviews), no filters (price/brand/length), no COD, single gateway.
- No international checkout (manual quote).
- Contact has no form; terms URL oddly nested (`/contact-us/terms-conditions/`).
- Console errors on every page (tracking scripts) and heavy third-party tags (FB, Google Ads, Jetpack).

## Tech notes
- Cart/session via WooCommerce cookies (`woocommerce_cart_hash`, `woocommerce_items_in_cart`); AJAX endpoint `/?wc-ajax=add_to_cart`.
- Analytics: GA, Google Ads remarketing `add_to_cart` event, Facebook pixel, WooCommerce order attribution (utm fields saved with order).
- Not analysed: logged-in dashboard, order-received page, emails (needs a real purchase).
