// Attacks the real app with a fake Supabase and Razorpay (no network, no real keys).
// Run: node --test backend/src/security.test.js
import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";

Object.assign(process.env, {
  NODE_ENV: "production", // index.js must not open its own port
  SUPABASE_URL: "https://fake.supabase.co",
  SUPABASE_SERVICE_ROLE_KEY: "fake",
  SUPABASE_JWT_SECRET: "fake-jwt-secret",
  RAZORPAY_KEY_ID: "fake",
  RAZORPAY_KEY_SECRET: "fake-secret",
});

const realFetch = globalThis.fetch;
let calls, orderStatus, orderTotal;

const PRODUCTS = [{ id: 1, slug: "cheap", title: "Cheap kite", price: 300, min_wholesale_qty: 20, step_price: 50 }, {
  id: 2, slug: "manja", title: "Manja", price: 400, min_wholesale_qty: null, step_price: null,
  variants: [{ length: "1000 var", cord: "6 Cord", price: 400 }, { length: "5000 var", cord: "9 Cord", price: 1500 }],
}];

globalThis.fetch = async (input, init = {}) => {
  const url = new URL(typeof input === "string" ? input : input.url ?? input);
  const method = init.method ?? "GET";
  const body = init.body ? JSON.parse(init.body) : null;
  calls.push({ method, path: url.pathname, query: url.searchParams, body });
  const json = (data, status = 200) =>
    new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });
  if (url.hostname === "api.razorpay.com") return json({ id: "order_rzp1", amount: body.amount, currency: body.currency });
  const table = url.pathname.split("/").pop();
  if (table === "store_settings") return json({ delivery_charge: 200, min_order_kites: 20 });
  if (table === "products") return json(PRODUCTS);
  if (method !== "GET") return table === "orders" && method === "POST" ? json({ id: 7 }, 201) : json([], 200);
  if (table === "orders") return json({ total: orderTotal, status: orderStatus, order_items: [{ product_id: 1, qty: 1, size: "20 kites" }] });
  if (table === "payment_attempts") {
    const rzp = url.searchParams.get("razorpay_order_id");
    if (!rzp) return json([]);
    const row = { id: 3, order_id: 7, attempt_number: 1 };
    if (rzp !== "eq.order_rzp1") return json([]);
    return json((new Headers(init.headers).get("accept") ?? "").includes("pgrst.object") ? row : [row]);
  }
  return json([]);
};

let server, base;
before(async () => {
  calls = [];
  const { default: app } = await import("./index.js");
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());
beforeEach(() => { calls = []; orderStatus = "payment_pending"; orderTotal = 500; });

// Each request comes from its own visitor IP unless a test sets one, so rate limits don't interfere.
let visitor = 0;
const send = async (method, path, body, headers = {}) => {
  const res = await realFetch(base + path, { method, headers: { "Content-Type": "application/json", "X-Forwarded-For": `10.0.0.${++visitor}`, ...headers }, body: JSON.stringify(body) });
  return { status: res.status, body: await res.json() };
};
const written = (table, method) => calls.find((c) => c.method === method && c.path.endsWith(`/${table}`));

const billing = { firstName: "A", lastName: "B", email: "a@b.co", phone: "9876543210", address: "x", city: "c", state: "s", pin: "1" };

test("order ignores the buyer's price, total, title, status and account id", async () => {
  const r = await send("POST", "/api/orders/create", {
    userId: "victim", billing: { ...billing, status: "confirmed" }, subtotal: 1, shipping: 0, total: 1, status: "confirmed",
    items: [{ productId: 1, qty: 40, price: 1, title: "Expensive combo", slug: "combo", size: "500 kites" }],
  });
  assert.equal(r.status, 200);
  const order = written("orders", "POST").body[0];
  assert.equal(order.total, 700); // 300 + 4 × 50 + 200 delivery
  assert.equal(order.status, "payment_pending");
  assert.equal(order.user_id, null);
  const item = written("order_items", "POST").body[0];
  assert.deepEqual([item.title, item.slug, item.price, item.size], ["Cheap kite", "cheap", 500, "40 kites"]);
});

test("bad carts and missing billing are rejected", async () => {
  for (const items of [[{ productId: 1, qty: -40 }], [{ productId: 1, qty: 21 }], [{ productId: 99, qty: 1 }], [null], []]) {
    assert.equal((await send("POST", "/api/orders/create", { billing, items })).status, 400);
  }
  assert.equal((await send("POST", "/api/orders/create", { billing: {}, items: [{ productId: 1, qty: 20 }] })).status, 400);
  for (const bad of [{ phone: "98765" }, { phone: "+919876543210" }, { email: "not-an-email" }]) {
    assert.equal((await send("POST", "/api/orders/create", { billing: { ...billing, ...bad }, items: [{ productId: 1, qty: 20 }] })).status, 400);
  }
  assert.equal(written("orders", "POST"), undefined);
});

test("email is optional", async () => {
  const { email: _email, ...noEmail } = billing;
  assert.equal((await send("POST", "/api/orders/create", { billing: noEmail, items: [{ productId: 1, qty: 20 }] })).status, 200);
  assert.equal(written("orders", "POST").body[0].email, "");
});

test("a one-word name is accepted, no name is not", async () => {
  const order = (b) => send("POST", "/api/orders/create", { billing: { ...billing, ...b }, items: [{ productId: 1, qty: 20 }] });
  assert.equal((await order({ firstName: "Raj", lastName: "" })).status, 200);
  assert.equal(written("orders", "POST").body[0].last_name, "");
  assert.equal((await order({ firstName: " ", lastName: "Patel" })).status, 400);
});

test("tracking by phone never asks the database for personal details", async () => {
  assert.equal((await send("POST", "/api/orders/track", { phone: "98765" })).status, 400);
  assert.equal((await send("POST", "/api/orders/track", { phone: { like: "%" } })).status, 400);
  assert.equal((await send("POST", "/api/orders/track", { phone: "9876543210" })).status, 200);
  const { query } = calls.find((c) => c.path.endsWith("/orders"));
  assert.equal(query.get("phone"), "eq.9876543210");
  assert.doesNotMatch(query.get("select"), /name|email|address|phone|\bpin\b|payment|\*/);
});

test("one visitor cannot run through phone numbers, and does not block others", async () => {
  const track = (ip) => send("POST", "/api/orders/track", { phone: "9876543210" }, { "X-Forwarded-For": ip });
  for (let i = 0; i < 10; i++) assert.equal((await track("20.0.0.1")).status, 200);
  assert.equal((await track("20.0.0.1")).status, 429);
  assert.equal((await track("20.0.0.2")).status, 200);
});

test("payment amount and currency come from the server", async () => {
  await send("POST", "/api/payments/create-order", { amount: 100, currency: "IDR", receipt: "order_7" });
  const rzp = calls.find((c) => c.path === "/v1/orders").body;
  assert.deepEqual([rzp.amount, rzp.currency], [50000, "INR"]);
});

test("a paid order cannot be paid again", async () => {
  orderStatus = "confirmed";
  assert.equal((await send("POST", "/api/payments/create-order", { receipt: "order_7" })).status, 409);
});

test("forged signature is refused; a real one confirms unpaid orders only", async () => {
  const pay = { razorpay_order_id: "order_rzp1", razorpay_payment_id: "pay_1" };
  assert.equal((await send("POST", "/api/payments/verify", { ...pay, razorpay_signature: "0".repeat(64) })).status, 400);
  assert.equal(written("orders", "PATCH"), undefined);
  const razorpay_signature = createHmac("sha256", "fake-secret").update("order_rzp1|pay_1").digest("hex");
  assert.equal((await send("POST", "/api/payments/verify", { ...pay, razorpay_signature })).status, 200);
  const upd = written("orders", "PATCH");
  assert.equal(upd.body.status, "confirmed");
  assert.match(upd.query.get("status"), /^in\.\(payment_pending,/);
});

test("strangers cannot change an order's status", async () => {
  const s = (body) => send("PATCH", "/api/orders/7/status", body);
  assert.equal((await s({ status: "confirmed", razorpayOrderId: "order_rzp1" })).status, 403);
  assert.equal((await s({ status: "payment_failed" })).status, 404);
  assert.equal((await s({ status: "payment_failed", razorpayOrderId: "order_guess" })).status, 404);
  assert.equal(written("orders", "PATCH"), undefined);
  assert.equal((await s({ status: "payment_failed", razorpayOrderId: "order_rzp1", razorpayPaymentId: "x" })).status, 200);
  const upd = written("orders", "PATCH");
  assert.deepEqual(upd.body, { status: "payment_failed" });
  assert.match(upd.query.get("status"), /^in\.\(payment_pending,/); // paid orders are never matched
  assert.equal((await send("PATCH", "/api/orders/7/attempt-status", { status: "Success", razorpayOrderId: "order_rzp1" })).status, 403);
});

test("admin and other people's orders need the right login", async () => {
  const { default: jwt } = await import("jsonwebtoken");
  const auth = (claims) => ({ Authorization: `Bearer ${jwt.sign(claims, "fake-jwt-secret")}` });
  const get = async (path, headers) => (await realFetch(base + path, { headers })).status;
  assert.equal(await get("/api/admin/orders"), 401);
  assert.equal(await get("/api/admin/orders", auth({ sub: "me", user_metadata: { role: "admin" } })), 403);
  assert.equal(await get("/api/admin/orders", auth({ sub: "me", app_metadata: { role: "admin" } })), 200);
  assert.equal(await get("/api/orders/user/victim", auth({ sub: "me" })), 403);
  assert.equal(await get("/api/orders/user/me", auth({ sub: "me" })), 200);
});

test("only an admin can write an item note, and only short text", async () => {
  const { default: jwt } = await import("jsonwebtoken");
  const admin = { Authorization: `Bearer ${jwt.sign({ sub: "me", app_metadata: { role: "admin" } }, "fake-jwt-secret")}` };
  const save = (note, headers) => send("PATCH", "/api/admin/order-items/3/note", { note }, headers);
  assert.equal((await save("x")).status, 401);
  assert.equal((await save("x".repeat(501), admin)).status, 400);
  assert.equal((await save({ a: 1 }, admin)).status, 400);
  assert.equal(written("order_items", "PATCH"), undefined);
  assert.equal((await save("  packed  ", admin)).status, 200);
  assert.deepEqual(written("order_items", "PATCH").body, { admin_note: "packed" });
});

test("costs are admin-only and validated", async () => {
  const { default: jwt } = await import("jsonwebtoken");
  const admin = { Authorization: `Bearer ${jwt.sign({ sub: "me", app_metadata: { role: "admin" } }, "fake-jwt-secret")}` };
  const courier = (cost, headers) => send("PATCH", "/api/admin/orders/7/courier", { cost }, headers);
  assert.equal((await courier(50)).status, 401);
  assert.equal((await courier(-1, admin)).status, 400);
  assert.equal((await courier("50", admin)).status, 400);
  assert.equal((await send("PATCH", "/api/admin/products/1", { cost_min: 20, cost_max: 10 }, admin)).status, 400);
  assert.equal(written("products", "PATCH"), undefined);
  assert.equal((await courier(50, admin)).status, 200);
  assert.deepEqual(written("orders", "PATCH").body, { courier_cost: 50 });
  assert.equal((await send("PATCH", "/api/admin/products/1", { cost_min: 12, cost_max: "" }, admin)).status, 200);
  assert.deepEqual(written("product_costs", "POST").body, { product_id: 1, cost_min: 12, cost_max: 12 });
});

test("a buyer shown an old total is told the new one, and no order is saved", async () => {
  const send20 = (expectedTotal) => send("POST", "/api/orders/create", { billing, items: [{ productId: 1, qty: 20 }], expectedTotal });
  const stale = await send20(450);
  assert.equal(stale.status, 409);
  assert.match(stale.body.error, /₹500/);
  assert.equal(written("orders", "POST"), undefined);
  assert.equal((await send20(500)).status, 200);
});

test("an unpaid order with an old price cannot be paid", async () => {
  orderTotal = 450;
  assert.equal((await send("POST", "/api/payments/create-order", { receipt: "order_7" })).status, 409);
  assert.equal(calls.find((c) => c.path === "/v1/orders"), undefined);
});

test("manja is charged at the chosen option's price; missing or made-up options are refused", async () => {
  const order = (items) => send("POST", "/api/orders/create", { billing, items });
  for (const size of [undefined, "5000 var, 6 Cord", { length: "1000 var" }]) {
    assert.equal((await order([{ productId: 2, qty: 1, size, price: 1 }])).status, 400);
  }
  assert.equal(written("orders", "POST"), undefined);
  assert.equal((await order([{ productId: 2, qty: 1, size: "1000 var, 6 Cord" }, { productId: 2, qty: 2, size: "5000 var, 9 Cord" }])).status, 200);
  assert.equal(written("orders", "POST").body[0].total, 3600); // 400 + 2 × 1500 + 200 delivery
  assert.deepEqual(written("order_items", "POST").body.map((i) => [i.size, i.price, i.qty]), [["1000 var, 6 Cord", 400, 1], ["5000 var, 9 Cord", 1500, 2]]);
});

test("admin options are checked, and the product price becomes the lowest one", async () => {
  const { default: jwt } = await import("jsonwebtoken");
  const admin = { Authorization: `Bearer ${jwt.sign({ sub: "me", app_metadata: { role: "admin" } }, "fake-jwt-secret")}` };
  const save = (variants) => send("PATCH", "/api/admin/products/2", { variants, step_price: 50 }, admin);
  const a = { length: "1000 var", cord: "6 Cord", price: 400 };
  for (const bad of ["x", [null], [{ ...a, price: 0 }], [{ ...a, price: "400" }], [{ ...a, cord: " " }], [a, a]]) {
    assert.equal((await save(bad)).status, 400);
  }
  assert.equal(written("products", "PATCH"), undefined);
  assert.equal((await save([{ ...a, price: 450, cost: 330 }, { ...a, cord: "9 Cord" }])).status, 200);
  assert.deepEqual(written("products", "PATCH").body, {
    variants: [{ ...a, price: 450 }, { ...a, cord: "9 Cord" }], price: 400, old_price: null, min_wholesale_qty: null, step_price: null,
  });
});

test("only an admin can tick an order packed or couriered", async () => {
  const { default: jwt } = await import("jsonwebtoken");
  const admin = { Authorization: `Bearer ${jwt.sign({ sub: "me", app_metadata: { role: "admin" } }, "fake-jwt-secret")}` };
  const tick = (body, headers) => send("PATCH", "/api/admin/orders/7/done", body, headers);
  assert.equal((await tick({ step: "packed", done: true })).status, 401);
  assert.equal((await tick({ step: "status", done: true }, admin)).status, 400);
  assert.equal((await tick({ step: "packed", done: "yes" }, admin)).status, 400);
  assert.equal(written("orders", "PATCH"), undefined);
  assert.equal((await tick({ step: "couriered", done: false }, admin)).status, 200);
  assert.deepEqual(written("orders", "PATCH").body, { couriered_at: null });
});

test("position numbers come first, the rest keep their order; only whole numbers are saved", async () => {
  const [cheap, manja] = PRODUCTS;
  manja.position = 1;
  try {
    const res = await realFetch(base + "/api/products");
    assert.deepEqual((await res.json()).map((p) => p.id), [manja.id, cheap.id]);
  } finally { delete manja.position; }
  const { default: jwt } = await import("jsonwebtoken");
  const admin = { Authorization: `Bearer ${jwt.sign({ sub: "me", app_metadata: { role: "admin" } }, "fake-jwt-secret")}` };
  const save = (position) => send("PATCH", "/api/admin/products/2", { position }, admin);
  for (const bad of [0, -1, 1.5, "2", 10000]) assert.equal((await save(bad)).status, 400);
  assert.equal(written("products", "PATCH"), undefined);
  assert.equal((await save(null)).status, 200);
  assert.deepEqual(written("products", "PATCH").body, { position: null });
});

test("only an admin can save the product order; picks are numbered and removed ones cleared", async () => {
  const { default: jwt } = await import("jsonwebtoken");
  const admin = { Authorization: `Bearer ${jwt.sign({ sub: "me", app_metadata: { role: "admin" } }, "fake-jwt-secret")}` };
  const save = (body, headers = admin) => send("PUT", "/api/admin/products/order", body, headers);
  assert.equal((await save({ ids: [2, 1] }, {})).status, 401);
  for (const bad of [{}, { ids: [] }, { ids: ["2"] }, { ids: [2, 2] }, { ids: [2], unpin: [2] }, { ids: "2" }]) assert.equal((await save(bad)).status, 400);
  assert.equal(written("products", "PATCH"), undefined);
  assert.equal((await save({ ids: [2, 1], unpin: [3] })).status, 200);
  const saved = calls.filter((c) => c.method === "PATCH").map((c) => [c.query.get("id"), c.body.position]).sort();
  assert.deepEqual(saved, [["eq.1", 2], ["eq.2", 1], ["eq.3", null]]);
});
