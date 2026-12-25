// One formula for the shop and the server: see backend/src/lib/packPrice.js.
import { isPack } from "../../backend/src/lib/packPrice.js";
export * from "../../backend/src/lib/packPrice.js";

/** Small line under a price: "Pack of 40 kites" for pack products, "" otherwise. */
export const packLabel = (p: Parameters<typeof isPack>[0]) => (isPack(p) ? `Pack of ${p.min_wholesale_qty} kites` : "");
