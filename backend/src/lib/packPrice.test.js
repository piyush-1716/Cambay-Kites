// Run: node --test backend/src/lib/packPrice.test.js
import { test } from "node:test";
import assert from "node:assert/strict";
import { linePrice, snapQty, isValidQty, orderKites, pickOption } from "./packPrice.js";

const kite = { price: 300, min_wholesale_qty: 20, step_price: 50 };

test("pack price is the MOQ price plus step_price per extra 5 kites", () => {
  assert.equal(linePrice(kite, 20), 300);
  assert.equal(linePrice(kite, 25), 350);
  assert.equal(linePrice(kite, 40), 500);
  assert.equal(linePrice(kite, 60), 700);
});

test("plain products stay price × qty", () => {
  assert.equal(linePrice({ price: 99 }, 3), 297);
  assert.equal(linePrice({ price: 99, min_wholesale_qty: 20 }, 3), 297); // no step_price → plain
});

test("quantities snap to MOQ + multiples of 5", () => {
  assert.equal(snapQty(kite, 1), 20);
  assert.equal(snapQty(kite, 21), 25);
  assert.equal(snapQty(kite, 40), 40); // old 40-kite carts stay valid
  assert.equal(snapQty(kite, 999999), 5000);
  assert.ok(isValidQty(kite, 45));
  assert.ok(!isValidQty(kite, 43));
  assert.ok(!isValidQty(kite, 15));
});

test("order minimum counts kites across designs, not other products", () => {
  const lines = [{ product: kite, qty: 40 }, { product: kite, qty: 60 }, { product: { price: 99 }, qty: 3 }, { product: undefined, qty: 9 }];
  assert.equal(orderKites(lines), 100);
});

import { orderProfit } from "./packPrice.js";
test("profit is a range, and unknown while a cost is missing", () => {
  const order = { total: 1000, courier_cost: 100, order_items: [
    { qty: 1, size: "20 kites", cost_min: 10, cost_max: 12 },
    { qty: 2, size: null, cost_min: 50, cost_max: 50 },
  ] };
  assert.deepEqual(orderProfit(order), { costMin: 300, costMax: 340, fee: 24, min: 536, max: 576 });
  order.order_items[1].cost_min = null;
  assert.equal(orderProfit(order), null);
});

import { currentOrderTotal } from "./packPrice.js";
test("an unpaid order is re-priced at today's prices", () => {
  const products = [{ id: 1, ...kite }, { id: 2, price: 99 }];
  const items = [{ product_id: 1, qty: 1, size: "25 kites" }, { product_id: 2, qty: 2, size: null }];
  assert.equal(currentOrderTotal(items, products, 200), 748);
  assert.equal(currentOrderTotal([{ product_id: 3, qty: 1 }], products, 200), null);
});

test("manja is priced by its length and cord; an unknown option has no price", () => {
  const manja = { id: 5, price: 400, variants: [{ length: "1000 var", cord: "6 Cord", price: 400 }, { length: "1000 var", cord: "9 Cord", price: 450 }] };
  assert.equal(pickOption(manja, "1000 var, 9 Cord").price, 450);
  assert.equal(pickOption(manja, "1000 var, 12 Cord"), null);
  assert.equal(pickOption(manja, undefined), null);
  assert.equal(pickOption(kite, "20 kites"), kite);
  assert.equal(currentOrderTotal([{ product_id: 5, qty: 2, size: "1000 var, 9 Cord" }], [manja], 200), 1100);
  assert.equal(currentOrderTotal([{ product_id: 5, qty: 2, size: null }], [manja], 200), null); // ordered before it had options
});
