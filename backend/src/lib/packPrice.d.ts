// Types for packPrice.js so the frontend (src/lib/packPrice.ts) can import it.
type PackFields = {
  price: number;
  min_wholesale_qty?: number | null;
  step_price?: number | null;
};
export const PACK_STEP: number;
export const MAX_PCS: number;
export function isPack(p: PackFields): boolean;
export function snapQty(p: PackFields, n: number): number;
export function isValidQty(p: PackFields, qty: number): boolean;
export function linePrice(p: PackFields, qty: number): number;
export function orderKites(lines: Array<{ product: PackFields | undefined | null; qty: number }>): number;
