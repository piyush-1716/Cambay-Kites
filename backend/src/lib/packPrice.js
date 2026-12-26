/**
 * Pack pricing, shared by the backend (authoritative order total) and the frontend (display).
 * A "pack" product: `price` buys `min_wholesale_qty` kites (kites only); each +5 kites adds `step_price`.
 * Delivery & packing is one flat charge per order (store_settings.delivery_charge), not part of a line.
 * Products without min_wholesale_qty + step_price are plain: price × qty.
 */
export const PACK_STEP = 5;
export const MAX_PCS = 5000; // sanity limit per order line

export const isPack = (p) => p.min_wholesale_qty > 0 && p.step_price != null;

/** Nearest valid qty at or above n: MOQ, MOQ+5, MOQ+10 … up to MAX_PCS. Plain products: n (min 1). */
export function snapQty(p, n) {
  if (!isPack(p)) return Math.max(1, Math.floor(n));
  const moq = p.min_wholesale_qty;
  const max = moq + Math.floor(Math.max(0, MAX_PCS - moq) / PACK_STEP) * PACK_STEP;
  const pcs = n <= moq ? moq : moq + Math.ceil((n - moq) / PACK_STEP) * PACK_STEP;
  return Math.min(pcs, max);
}

export const isValidQty = (p, qty) => Number.isInteger(qty) && snapQty(p, qty) === qty;

/** Total for one cart line. */
export function linePrice(p, qty) {
  const price = Number(p.price);
  if (!isPack(p)) return price * qty;
  return price + ((qty - p.min_wholesale_qty) / PACK_STEP) * Number(p.step_price);
}

/** Kites in an order: pack lines only (manja, firki… don't count toward the order minimum). */
export const orderKites = (lines) => lines.reduce((n, { product, qty }) => n + (product && isPack(product) ? qty : 0), 0);
