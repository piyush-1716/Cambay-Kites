/**
 * src/config/features.ts — central feature switches
 *
 * HOW TO RE-ENABLE LOGIN LATER
 * ----------------------------
 * Set AUTH_ENABLED to `true`. Nothing else needs to change: every place that
 * used to ask for login is marked with `AUTH_ENABLED` and the original login
 * code (AuthProvider, LoginModal, profile page, requireAuth) is untouched.
 *
 * WHILE AUTH_ENABLED = false (PatangDori-style guest flow)
 * --------------------------------------------------------
 * - Header: no Login button / account icon.
 * - Cart + cart sidebar: "Checkout" goes straight to /checkout.
 * - Checkout: works as guest (email + phone typed in the form). The backend
 *   already accepts guest orders (orders.user_id is nullable).
 * - Order tracking: lookup by Order ID + email, no login needed.
 * - Profile page: shows a "not available" message instead of a login prompt.
 * - Reviews: "write a review" is hidden (reviews need a logged-in buyer).
 * - LoginModal is not mounted at all.
 */
export const AUTH_ENABLED = false;
