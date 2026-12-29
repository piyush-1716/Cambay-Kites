/**
 * backend/src/controllers/payments.controller.js
 *
 * Handles Razorpay order creation and signature verification.
 * The KEY_SECRET never leaves the backend.
 */

import { createRazorpayOrder, verifyRazorpaySignature } from "../lib/razorpay.js";
import { supabase } from "../lib/supabase.js";
import { UNPAID_STATUSES } from "./orders.controller.js";
import { loadSettings } from "./settings.controller.js";
import { currentOrderTotal } from "../lib/packPrice.js";

// ── Create Razorpay Order ─────────────────────────────────────────────────────

/**
 * POST /api/payments/create-order
 * Body: { receipt: "order_<id>" } — amount comes from the saved order, currency is always INR.
 */
export async function createOrder(req, res, next) {
  try {
    const { receipt } = req.body;

    console.log(`[payments] create-order request: receipt=${receipt}`);

    // Parse receipt to get order ID (e.g., 'order_123')
    if (!/^order_\d{1,15}$/.test(receipt)) {
       return res.status(400).json({ error: "Invalid receipt format" });
    }

    const orderId = parseInt(receipt.split("_")[1], 10);
    
    // Fetch authoritative order total from the database
    const { data: dbOrder, error: orderError } = await supabase
      .from("orders")
      .select("total, status, order_items(product_id, qty, size)")
      .eq("id", orderId)
      .single();

    if (orderError || !dbOrder) {
      return res.status(404).json({ error: "Order not found" });
    }
    if (!UNPAID_STATUSES.includes(dbOrder.status)) {
      return res.status(409).json({ error: "This order is already paid or closed." });
    }

    // An old unpaid order keeps its old prices: don't let it be paid once they have changed.
    const { data: products, error: productsError } = await supabase
      .from("products")
      .select("id, price, min_wholesale_qty, step_price, variants")
      .eq("available", true)
      .in("id", dbOrder.order_items.map((i) => i.product_id).filter(Boolean));
    if (productsError) throw new Error(`Failed to fetch product prices: ${productsError.message}`);
    const { delivery_charge } = await loadSettings();
    if (currentOrderTotal(dbOrder.order_items, products, delivery_charge) !== Number(dbOrder.total)) {
      return res.status(409).json({ error: "Prices have changed since this order was made. Please place a new order." });
    }

    const serverAmount = Math.round(dbOrder.total * 100); // in paise
    if (serverAmount < 100) {
      return res.status(400).json({ error: "Invalid amount. Must be at least 100 paise (₹1)." });
    }

    console.log(`[payments] Creating Razorpay order with secure amount: ${serverAmount} paise`);
    // Never take the currency from the request: 75000 paise = ₹750, but 75000 in a weaker currency is far less.
    const order = await createRazorpayOrder(serverAmount, "INR", receipt);

    console.log(`[payments] Razorpay order created: ${order.id}`);

    // Determine the next attempt number for this order server-side
    const { data: existingAttempts } = await supabase
      .from("payment_attempts")
      .select("attempt_number")
      .eq("order_id", orderId)
      .order("attempt_number", { ascending: false })
      .limit(1);

    const attemptNumber = (existingAttempts?.[0]?.attempt_number ?? 0) + 1;

    const { error: attemptInsertError } = await supabase.from("payment_attempts").insert({
      order_id: orderId,
      attempt_number: attemptNumber,
      status: "pending",
      razorpay_order_id: order.id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

    if (attemptInsertError) {
      console.error("[payments] Failed to log payment attempt:", attemptInsertError);
      return res.status(500).json({ error: "Failed to initialize payment attempt" });
    }

    res.json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      attemptNumber,
    });
  } catch (err) {
    console.error("[payments] Error in createOrder:", err);
    res.status(500).json({ error: "Failed to create payment order. Please try again." });
  }
}

// ── Verify Razorpay Signature ─────────────────────────────────────────────────

/**
 * POST /api/payments/verify
 * Body: { razorpay_order_id, razorpay_payment_id, razorpay_signature }
 */
export async function verifyPayment(req, res, next) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    console.log(`[payments] verify request: order=${razorpay_order_id}, payment=${razorpay_payment_id}`);

    if (![razorpay_order_id, razorpay_payment_id, razorpay_signature].every((v) => v && typeof v === "string")) {
      return res.status(400).json({ error: "Missing required payment fields" });
    }

    // Validate signature format
    if (!/^[0-9a-f]{64}$/.test(razorpay_signature)) {
      console.warn("[payments] Invalid signature format received");
      return res.status(400).json({ error: "Invalid signature format" });
    }

    const isValid = verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature);

    if (!isValid) {
      console.warn(`[payments] Signature mismatch for order: ${razorpay_order_id}`);
      return res.status(400).json({
        success: false,
        error: "Payment signature verification failed.",
      });
    }

    console.log(`[payments] ✓ Payment verified for Razorpay order: ${razorpay_order_id}`);
    
    // Server-side confirmation:
    // 1. Find the payment attempt using razorpay_order_id
    const { data: attempt, error: attemptError } = await supabase
      .from("payment_attempts")
      .select("order_id, attempt_number")
      .eq("razorpay_order_id", razorpay_order_id)
      .single();

    if (attemptError || !attempt) {
      console.error("[payments] Payment attempt not found for order:", razorpay_order_id);
      return res.status(404).json({ error: "Payment attempt not found" });
    }

    // 2. Update the attempt status to success
    const { error: attemptUpdateError } = await supabase
      .from("payment_attempts")
      .update({
        status: "success",
        razorpay_payment_id,
        updated_at: new Date().toISOString()
      })
      .eq("order_id", attempt.order_id)
      .eq("attempt_number", attempt.attempt_number);

    // 3. Update the order status to confirmed (unpaid orders only, so replaying an old
    //    signature can't move a shipped or cancelled order back to confirmed)
    const { error: orderUpdateError } = await supabase
      .from("orders")
      .update({
        status: "confirmed",
        razorpay_payment_id
      })
      .eq("id", attempt.order_id)
      .in("status", UNPAID_STATUSES);

    if (attemptUpdateError || orderUpdateError) {
      console.error("[payments] PAID but not saved:", { order: attempt.order_id, razorpay_payment_id, attemptUpdateError, orderUpdateError });
      return res.status(500).json({ error: "Payment received but the order could not be updated." });
    }

    console.log(`[payments] ✓ DB updated for order: ${attempt.order_id}`);

    res.json({ success: true, orderId: attempt.order_id });
  } catch (err) {
    console.error("[payments] Error in verifyPayment:", err);
    next(err);
  }
}
