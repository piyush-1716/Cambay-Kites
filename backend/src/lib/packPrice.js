/**
 * Pack pricing, shared by the backend (authoritative order total) and the frontend (display).
 * A "pack" product: `price` buys `min_wholesale_qty` pcs in one courier box, delivery included.
 * Each +5 pcs adds `step_price` (kites only); each extra box of `box_qty` pcs adds `box_charge`.
 * Products without min_wholesale_qty + step_price are plain: price × qty.
 */
export const PACK_STEP = 5;
export const MAX_PCS = 5000; // sanity limit per order line

export const isPack = (p) => p.min_wholesale_qty > 0 && p.step_price != null;

export const boxCount = (p, pcs) => (p.box_qty > 0 ? Math.ceil(pcs / p.box_qty) : 1);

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
  const moq = p.min_wholesale_qty;
  const extraBoxes = boxCount(p, qty) - boxCount(p, moq);
  return price + ((qty - moq) / PACK_STEP) * Number(p.step_price) + extraBoxes * Number(p.box_charge ?? 0);
}
