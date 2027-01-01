/**
 * backend/src/controllers/orders.controller.js
 *
 * Handles order creation (with order items), user order history,
 * and order tracking by phone number.
 */

import { supabase } from "../lib/supabase.js";
import { hasOptions, isPack, isValidQty, linePrice, orderKites, pickOption, MAX_PCS } from "../lib/packPrice.js";
import { loadSettings } from "./settings.controller.js";
import { getUserFromToken } from "./reviews.controller.js";

/** Orders in these statuses can still be paid; anything else is already paid or closed. */
export const UNPAID_STATUSES = ["payment_pending", "payment_failed", "payment_cancelled", "pending"];

const REQUIRED_BILLING = ["firstName", "phone", "address", "city", "state", "pin"];

/** Indian mobile, saved as 10 digits. It is how customers find their orders, so it must be exact. */
const PHONE_RE = /^[6-9]\d{9}$/;

// ── Create order + order items ─────────────────────────────────────────────────

/**
 * POST /api/orders/create
 * Body: { billing, items: [{ productId, qty, size? }], expectedTotal? } (size = manja option) — prices, totals and titles always come from the DB.
 */
export async function createOrder(req, res, next) {
  try {
    const { billing, items, expectedTotal } = req.body;
    // Delivery & packing charge and order minimum come from Admin → Settings — never trust client values.
    const { delivery_charge, min_order_kites } = await loadSettings();
    const shipping = Number(delivery_charge);

    if (!billing || !Array.isArray(items) || items.length === 0 || items.length > 200) {
      return res.status(400).json({ error: "billing and items are required" });
    }
    for (const field of REQUIRED_BILLING) {
      const v = billing[field];
      if (typeof v !== "string" || !v.trim() || v.length > 300) {
        return res.status(400).json({ error: `Missing or invalid ${field}` });
      }
    }
    if (!PHONE_RE.test(billing.phone)) {
      return res.status(400).json({ error: "Enter a valid 10-digit mobile number" });
    }
    // Checkout asks for one full name, so a one-word name has no last name; the column is NOT NULL, so save "".
    const lastName = String(billing.lastName ?? "").trim().slice(0, 300);
    // Email is optional; the column is NOT NULL, so no email is saved as "".
    const email = String(billing.email ?? "").trim().toLowerCase();
    if (email && (email.length > 300 || !/^\S+@\S+\.\S+$/.test(email))) {
      return res.status(400).json({ error: "Invalid email" });
    }

    // Validate items before fetching prices
    for (const item of items) {
      if (!Number.isInteger(item?.productId) || item.productId <= 0) {
        return res.status(400).json({ error: "Missing or invalid productId" });
      }
      if (!Number.isInteger(item.qty) || item.qty <= 0 || item.qty > MAX_PCS) {
        return res.status(400).json({ error: `Invalid quantity for item ${item.productId}` });
      }
    }

    // Fetch authoritative prices from DB
    const productIds = items.map((item) => item.productId);
    const { data: dbProducts, error: productsError } = await supabase
      .from("products")
      .select("id, slug, title, price, min_wholesale_qty, step_price, variants")
      .eq("available", true)
      .in("id", productIds);

    if (productsError) {
      return res.status(500).json({ error: "Failed to fetch product prices" });
    }

    for (const item of items) {
      const dbProduct = dbProducts.find((p) => p.id === item.productId);
      if (!dbProduct) {
        return res.status(400).json({ error: "An item in your cart is no longer available. Please remove it and try again." });
      }
      if (!pickOption(dbProduct, item.size)) {
        return res.status(400).json({ error: `The length and cord you chose for ${dbProduct.title} is no longer available. Please remove it and choose again.` });
      }
      if (isPack(dbProduct) ? !isValidQty(dbProduct, item.qty) : item.qty > 50) {
        return res.status(400).json({ error: `Invalid quantity for ${dbProduct.title}` });
      }
    }

    const kites = orderKites(items.map((item) => ({ product: dbProducts.find((p) => p.id === item.productId), qty: item.qty })));
    if (kites > 0 && kites < min_order_kites) {
      return res.status(400).json({ error: `Minimum order is ${min_order_kites} kites (you have ${kites}). Mix any designs to reach it.` });
    }

    let serverSubtotal = 0;
    const validItems = items.map((item) => {
      const dbProduct = pickOption(dbProducts.find((p) => p.id === item.productId), item.size);
      const total = linePrice(dbProduct, item.qty);
      serverSubtotal += total;
      // Title, slug and size are what you pack from, so they come from the DB too: otherwise a buyer
      // could pay for a cheap product and have the order name an expensive one.
      const line = { product_id: dbProduct.id, slug: dbProduct.slug, title: dbProduct.title };
      if (!isPack(dbProduct)) return { ...line, price: dbProduct.price, qty: item.qty, size: hasOptions(dbProduct) ? item.size : null };
      // Stored as one line (qty 1, line total) so every order view's price × qty stays right.
      return { ...line, price: total, qty: 1, size: `${item.qty} kites` };
    });

    const serverTotal = serverSubtotal + Number(shipping);
    console.log(`[orders] Server-computed total: ₹${serverTotal}`);
    // Never charge an amount the buyer was not shown (their page may predate a price change).
    if (expectedTotal !== undefined && Number(expectedTotal) !== serverTotal) {
      return res.status(409).json({ error: `Prices have changed. Your new total is ₹${serverTotal}. Please check it and tap Pay again.` });
    }

    // Only a verified login can attach the order to an account; guests send no token.
    const user = await getUserFromToken(req.headers.authorization);

    // Insert order row
    const { data: orderData, error: orderError } = await supabase
      .from("orders")
      .insert([
        {
          user_id: user?.id ?? null,
          first_name: billing.firstName,
          last_name: lastName,
          email,
          phone: billing.phone,
          address: billing.address,
          city: billing.city,
          state: billing.state,
          pin: billing.pin,
          country: String(billing.country || "India").slice(0, 100),
          notes: billing.notes ? String(billing.notes).slice(0, 1000) : null,
          subtotal: serverSubtotal,
          shipping: Number(shipping),
          total: serverTotal,
          payment_method: "razorpay",
          status: "payment_pending",
          payment_error: null,
          payment_retry_count: 0,
          last_payment_attempt_at: new Date().toISOString(),
        },
      ])
      .select("id")
      .single();

    if (orderError || !orderData) {
      console.error("[orders] Failed to create order row:", orderError);
      return res.status(500).json({ error: "Failed to create order" });
    }

    const orderId = orderData.id;
    console.log(`[orders] Order row created: id=${orderId}`);

    // Insert order_items
    const orderItems = validItems.map((item) => ({ order_id: orderId, ...item }));

    const { error: itemsError } = await supabase
      .from("order_items")
      .insert(orderItems);

    if (itemsError) {
      console.error("[orders] Failed to insert order items:", itemsError);
      return res.status(500).json({ error: "Failed to add items to order" });
    }

    console.log(`[orders] Inserted ${orderItems.length} order items for order ${orderId}`);
    res.json({ orderId });
  } catch (err) {
    console.error("[orders] Unexpected error in createOrder:", err);
    next(err);
  }
}



// ── Update payment attempt / order status after a failed or cancelled payment ──

const CLIENT_TEXT_MAX = 300;

/**
 * Order ids are sequential, so these two public routes also need the attempt's Razorpay order id,
 * which only the browser that started the payment has.
 */
async function findAttempt(orderId, razorpayOrderId) {
  if (!Number.isInteger(orderId) || typeof razorpayOrderId !== "string" || !razorpayOrderId) return null;
  const { data } = await supabase
    .from("payment_attempts")
    .select("id")
    .eq("order_id", orderId)
    .eq("razorpay_order_id", razorpayOrderId)
    .maybeSingle();
  return data;
}

/**
 * PATCH /api/orders/:id/attempt-status
 * Body: { razorpayOrderId, status: "failed" | "cancelled", errorMessage? }
 */
export async function updateAttemptStatus(req, res, next) {
  try {
    const orderId = parseInt(req.params.id, 10);
    const { razorpayOrderId, status, errorMessage } = req.body;

    // "success" is only ever set by the server, after signature verification
    if (status !== "failed" && status !== "cancelled") {
      return res.status(403).json({ error: "Forbidden: status must be failed or cancelled" });
    }

    const attempt = await findAttempt(orderId, razorpayOrderId);
    if (!attempt) return res.status(404).json({ error: "Payment attempt not found" });

    const updatePayload = { status, updated_at: new Date().toISOString() };
    if (errorMessage) updatePayload.error_message = String(errorMessage).slice(0, CLIENT_TEXT_MAX);

    const { error } = await supabase
      .from("payment_attempts")
      .update(updatePayload)
      .eq("id", attempt.id)
      .neq("status", "success");

    if (error) {
      console.error("[orders] updateAttemptStatus error:", error);
      return res.status(500).json({ error: "Failed to update payment attempt" });
    }

    console.log(`[orders] Attempt status updated to "${status}" for order ${orderId}`);
    res.json({ success: true });
  } catch (err) {
    console.error("[orders] Unexpected error in updateAttemptStatus:", err);
    next(err);
  }
}

/**
 * PATCH /api/orders/:id/status
 * Body: { razorpayOrderId, status, paymentError? }
 */
export async function updateOrderStatus(req, res, next) {
  try {
    const orderId = parseInt(req.params.id, 10);
    const { razorpayOrderId, status, paymentError } = req.body;

    const CLIENT_ALLOWED_STATUSES = new Set(["payment_failed", "payment_cancelled"]);
    if (!CLIENT_ALLOWED_STATUSES.has(status)) {
      return res.status(403).json({ error: "Forbidden: cannot set this status via this endpoint" });
    }

    const attempt = await findAttempt(orderId, razorpayOrderId);
    if (!attempt) return res.status(404).json({ error: "Payment attempt not found" });

    const updatePayload = { status };
    if (paymentError) updatePayload.payment_error = String(paymentError).slice(0, CLIENT_TEXT_MAX);

    // A paid, shipped or delivered order can never be pushed back to failed/cancelled from here.
    const { error } = await supabase
      .from("orders")
      .update(updatePayload)
      .eq("id", orderId)
      .in("status", UNPAID_STATUSES);

    if (error) {
      console.error("[orders] updateOrderStatus error:", error);
      return res.status(500).json({ error: "Failed to update order" });
    }

    console.log(`[orders] Order ${orderId} status updated to: ${status}`);
    res.json({ success: true });
  } catch (err) {
    console.error("[orders] Unexpected error in updateOrderStatus:", err);
    next(err);
  }
}

// ── Get orders by user ────────────────────────────────────────────────────────

/**
 * GET /api/orders/user/:userId
 */
export async function getOrdersByUser(req, res, next) {
  try {
    const userId = req.params.userId?.trim();

    console.log(`[orders] Fetching orders for user_id=${userId}`);

    if (!userId) {
      return res.status(400).json({ error: "Invalid user ID" });
    }
    if (userId !== req.user.sub) {
      return res.status(403).json({ error: "Forbidden: you can only view your own orders" });
    }

    const { data, error } = await supabase
      .from("orders")
      .select(
        "id, status, created_at, first_name, last_name, email, subtotal, shipping, total, payment_method, payment_error, order_items(id, title, qty, price, size)"
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("[orders] getOrdersByUser error:", error);
      return res.status(500).json({ error: error.message });
    }

    console.log(`[orders] Found ${(data ?? []).length} orders for user ${userId}`);
    res.json(data ?? []);
  } catch (err) {
    console.error("[orders] Unexpected error in getOrdersByUser:", err);
    next(err);
  }
}

// ── Track orders by phone number ──────────────────────────────────────────────

/**
 * POST /api/orders/track  Body: { phone }
 * Anyone who knows the number can look it up, so never return name, address, email or payment details.
 */
export async function trackOrders(req, res, next) {
  try {
    const phone = String(req.body.phone ?? "");
    if (!PHONE_RE.test(phone)) {
      return res.status(400).json({ error: "Enter a valid 10-digit mobile number" });
    }

    const { data, error } = await supabase
      .from("orders")
      .select("id, status, created_at, subtotal, shipping, total, order_items(id, title, qty, price, size)")
      .eq("phone", phone)
      .order("created_at", { ascending: false })
      .limit(20);

    if (error) {
      console.error("[orders] trackOrders error:", error);
      return res.status(500).json({ error: "Could not load orders. Please try again." });
    }
    res.json(data);
  } catch (err) {
    console.error("[orders] Unexpected error in trackOrders:", err);
    next(err);
  }
}
