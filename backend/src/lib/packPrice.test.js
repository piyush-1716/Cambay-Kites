// Run: node --test backend/src/lib/packPrice.test.js
import { test } from "node:test";
import assert from "node:assert/strict";
import { linePrice, snapQty, isValidQty } from "./packPrice.js";

const kite = { price: 600, min_wholesale_qty: 40, step_price: 60, box_qty: 50, box_charge: 150 };

test("pack price adds kites, then a box charge per extra box", () => {
  assert.equal(linePrice(kite, 40), 600);
  assert.equal(linePrice(kite, 50), 720);
  assert.equal(linePrice(kite, 55), 930);
  assert.equal(linePrice(kite, 100), 1470);
  assert.equal(linePrice(kite, 105), 1680);
  assert.equal(linePrice({ ...kite, box_qty: null }, 100), 1320);
});

test("plain products stay price × qty", () => {
  assert.equal(linePrice({ price: 99 }, 3), 297);
  assert.equal(linePrice({ price: 99, min_wholesale_qty: 40 }, 3), 297); // no step_price → plain
});

test("quantities snap to MOQ + multiples of 5", () => {
  assert.equal(snapQty(kite, 1), 40);
  assert.equal(snapQty(kite, 41), 45);
  assert.equal(snapQty(kite, 999999), 5000);
  assert.ok(isValidQty(kite, 45));
  assert.ok(!isValidQty(kite, 43));
  assert.ok(!isValidQty(kite, 35));
  assert.ok(!isValidQty(kite, 5005));
});
