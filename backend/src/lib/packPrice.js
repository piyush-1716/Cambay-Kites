/**
 * Pack pricing, shared by the backend (authoritative order total) and the frontend (display).
 * A "pack" product: `price` buys `min_wholesale_qty` kites (kites only); each +5 kites adds `step_price`.
 * Delivery & packing is one flat charge per order (store_settings.delivery_charge), not part of a line.
 * Products without min_wholesale_qty + step_price are plain: price × qty.
 */
export const PACK_STEP = 5;
export const MAX_PCS = 5000; // sanity limit per order line

export const isPack = (p) => p.min_wholesale_qty > 0 && p.step_price != null;

/** Manja: `variants` = [{ length, cord, price }], one price per length + cord. Other products have none. */
export const hasOptions = (p) => p.variants?.length > 0;
/** An option as saved in cart lines and order_items.size: "2500 var (250 gm), 9 Cord". */
export const optionName = (v) => `${v.length}, ${v.cord}`;
/** The product at the chosen option's price, or null if that option is not on sale. No options: the product itself. */
export function pickOption(p, size) {
  if (!hasOptions(p)) return p;
  const v = p.variants.find((x) => optionName(x) === size);
  return v ? { ...p, price: v.price } : null;
}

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

/** A saved, unpaid order's total at today's prices, or null if an item is no longer on sale. */
export function currentOrderTotal(items, products, shipping) {
  let total = Number(shipping);
  for (const item of items) {
    const product = products.find((x) => x.id === item.product_id);
    const p = product && pickOption(product, item.size);
    if (!p) return null;
    // Pack lines are saved as qty 1 with the kite count in size ("45 kites").
    total += linePrice(p, item.size?.endsWith(" kites") ? parseInt(item.size, 10) : item.qty);
  }
  return total;
}

/** Kites in an order: pack lines only (manja, firki… don't count toward the order minimum). */
export const orderKites = (lines) => lines.reduce((n, { product, qty }) => n + (product && isPack(product) ? qty : 0), 0);

// shortcut: Razorpay's standard 2% + 18% GST; change it here if your dashboard shows another rate.
export const PAYMENT_FEE_RATE = 0.0236;

/** Profit range of an admin order, or null while any item has no cost. */
export function orderProfit(order) {
  const items = order.order_items;
  if (items.some((i) => i.cost_min == null || i.cost_max == null)) return null;
  // Pack lines keep their kite count in size ("20 kites"); other lines count qty.
  const pieces = (i) => (i.size?.endsWith(" kites") ? parseInt(i.size, 10) : 1) * i.qty;
  const cost = (k) => Math.round(items.reduce((n, i) => n + pieces(i) * Number(i[k]), 0));
  const costMin = cost("cost_min"), costMax = cost("cost_max");
  const fee = Math.round(Number(order.total) * PAYMENT_FEE_RATE);
  const left = Number(order.total) - fee - Number(order.courier_cost ?? 0);
  return { costMin, costMax, fee, min: left - costMax, max: left - costMin };
}
