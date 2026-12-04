# Complete Customer Flow – PatangDori.com

## A. Main purchase flow (no login at any step)
1. Land on **Home** (or Google → straight to a Category/Product, SEO-heavy).
2. Browse via mega-menu / category tile / search autocomplete.
3. **Category** → sort/paginate → either
   - **Add to cart** directly from card (AJAX; "View cart" appears; sticky cart dock) or
   - open **Product** (variants, tabs, WhatsApp help) → Add to cart (stays on page, notice with "View cart").
4. **Cart**: change qty, see savings, optional coupon, free shipping line → **Proceed to Checkout**.
5. **Checkout** as guest: address + PIN + phone (+ optional GSTIN, optional "create account") → choose Free vs Express shipping → **Proceed to Pay**.
6. **CCAvenue** hosted payment (UPI/card/netbanking/wallet) → success/fail returns to site.
7. **Order received** page + confirmation email.
8. Within 24–48h: **shipped email + WhatsApp** with courier + tracking ID.
9. Customer opens **Order tracking** page → picks courier site → pastes ID.
10. Post-delivery: 7-day return / damaged replacement via WhatsApp or email with photos.

## B. Optional account flow
Checkout checkbox "Create an account?" (or "Returning customer? Login") → `/my-account/` shows orders/addresses. Reviews restricted to verified logged-in buyers.

## C. Help / support flow
Any page → floating WhatsApp button (page title + URL pre-filled) → human reply. Product page also has its own "Need help? WhatsApp" link. Email as fallback. No ticket system, no chat bot.

## D. International flow
Cart/footer/home banner → "International orders" → enquiry form or WhatsApp → team quotes shipping manually → payment arranged offline. Website checkout stays India-only.

## E. Bulk / combo flow
Menu "Festival Combos & Bulk Orders" → `/product-category/combo-deals/` (5 pre-bundled combo products, e.g. "Pack of 3") → normal add-to-cart. Larger needs → WhatsApp.

## F. Key behaviours worth noting
- **Guest-first**: login never blocks cart, checkout, wishlist (no wishlist at all).
- **One payment gateway**, no COD seen.
- **Free shipping default** with paid Express upsell (₹147 on a ₹683 order).
- Prices always labelled "Price Including GST"; checkout shows GST amount.
- Strike-through MRP + sale price + "Save ₹X" in cart (loss-aversion/anchoring).
- Cart/checkout kept very short: no extra steps, no order-review page.
