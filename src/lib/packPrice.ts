// One formula for the shop and the server: see backend/src/lib/packPrice.js.
import { isPack, PACK_STEP } from "../../backend/src/lib/packPrice.js";
export * from "../../backend/src/lib/packPrice.js";

/** Per-kite price as shown to admin and buyer: nearest whole rupee. Display only, never for totals. */
export const perKite = (price: number, count: number) => Math.round(price / count);

/** Small line under a price:"for 20 kites · +5 for ₹50" for pack products, "" otherwise. */
export const packLabel = (p: Parameters<typeof isPack>[0]) =>
  isPack(p) ? `for ${p.min_wholesale_qty} kites · +${PACK_STEP} for ₹${p.step_price}` : "";
