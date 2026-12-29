// Types for packPrice.js so the frontend (src/lib/packPrice.ts) can import it.
type PackFields = {
  price: number;
  min_wholesale_qty?: number | null;
  step_price?: number | null;
};
export type Variant = { length: string; cord: string; price: number };
type WithOptions = { price: number; variants?: Variant[] | null };
export function hasOptions<T extends WithOptions>(p: T): p is T & { variants: Variant[] };
export function optionName(v: Pick<Variant, "length" | "cord">): string;
export function pickOption<T extends WithOptions>(p: T, size?: string | null): T | null;
export const PACK_STEP: number;
export const MAX_PCS: number;
export function isPack(p: PackFields): boolean;
export function snapQty(p: PackFields, n: number): number;
export function isValidQty(p: PackFields, qty: number): boolean;
export function linePrice(p: PackFields, qty: number): number;
export function orderKites(lines: Array<{ product: PackFields | undefined | null; qty: number }>): number;
export const PAYMENT_FEE_RATE: number;
export function orderProfit(order: {
  total: number;
  courier_cost: number | null;
  order_items: Array<{ qty: number; size: string | null; cost_min: number | null; cost_max: number | null }>;
}): { costMin: number; costMax: number; fee: number; min: number; max: number } | null;
