/**
 * backend/src/controllers/admin.controller.js — admin-only product & order management.
 * Mounted behind requireAuth + requireAdmin (see routes/admin.routes.js).
 */

import { supabase } from "../lib/supabase.js";
import { optionName } from "../lib/packPrice.js";

const PRODUCT_BUCKET = process.env.PRODUCT_BUCKET || "products";
const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];

// Only these columns can be written; anything else in the body is ignored.
const PRODUCT_FIELDS = [
  "title", "slug", "description", "price", "old_price", "image_url", "category_id",
  "available", "show_on_home", "bestseller", "kite_size", "kite_type", "manja_cord", "is_combo", "min_wholesale_qty",
  "step_price", "variants", "position",
];

const slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-");

/** Manja options, only the public fields. null: none. undefined: not valid. */
function cleanVariants(v) {
  if (v === null || (Array.isArray(v) && !v.length)) return null;
  if (!Array.isArray(v) || v.length > 100) return undefined;
  const text = (s) => (typeof s === "string" ? s.trim() : "");
  const out = v.map((x) => ({ length: text(x?.length), cord: text(x?.cord), price: x?.price }));
  const ok = out.every((x) => x.length && x.cord && x.length.length <= 60 && x.cord.length <= 60 && Number.isFinite(x.price) && x.price > 0);
  return ok && new Set(out.map(optionName)).size === out.length ? out : undefined;
}

function pickProduct(body, { partial }) {
  const out = {};
  for (const k of PRODUCT_FIELDS) if (body[k] !== undefined) out[k] = body[k] === "" ? null : body[k];
  if (out.variants !== undefined) {
    out.variants = cleanVariants(out.variants);
    if (out.variants === undefined) return { error: "Each option needs a different length and cord, and a price above 0" };
    // `price` is the "From" price on cards; pack and sale prices don't apply to options.
    if (out.variants) Object.assign(out, { price: Math.min(...out.variants.map((x) => x.price)), old_price: null, min_wholesale_qty: null, step_price: null });
  }
  if (!partial) {
    if (!out.title || !(Number(out.price) >= 0) || !out.image_url) return { error: "title, price and image_url are required" };
    out.slug = out.slug || slugify(out.title);
  }
  if (out.price !== undefined && !(Number(out.price) >= 0)) return { error: "price must be a number >= 0" };
  if (out.position != null && !(Number.isInteger(out.position) && out.position > 0 && out.position < 10000)) return { error: "Position must be a whole number from 1 to 9999" };
  // Sizes are always inches: store "27", not "27 inch".
  if (typeof out.kite_size === "string") out.kite_size = out.kite_size.trim().replace(/\s*(inch(es)?|in|"|″)\.?$/i, "") || null;
  return { data: out };
}

/** Optional private cost per kite/piece. undefined: leave as is; null: clear; one value fills both ends. */
function pickCost(body) {
  if (body.cost_min === undefined && body.cost_max === undefined) return {};
  const [a, b] = [body.cost_min, body.cost_max].map((v) => (v === "" || v == null ? null : Number(v)));
  if (a === null && b === null) return { cost: null };
  const cost = { cost_min: a ?? b, cost_max: b ?? a };
  if (!(cost.cost_min >= 0 && cost.cost_max >= cost.cost_min && cost.cost_max < 1e6)) return { error: "Cost must be 0 or more, and low cost not above high cost" };
  return { cost };
}

async function saveCost(productId, cost) {
  if (cost === undefined) return null;
  const table = supabase.from("product_costs");
  const { error } = cost ? await table.upsert({ product_id: Number(productId), ...cost }) : await table.delete().eq("product_id", productId);
  return error;
}

const fail = (res, error) => res.status(error.code === "23505" ? 409 : 500).json({ error: error.message });

// ── Products ──────────────────────────────────────────────────────────────────

export async function listProducts(_req, res, next) {
  try {
    const { data, error } = await supabase
      .from("products").select("*, categories(id, name, slug), product_images(id, image_url, sort_order), product_costs(cost_min, cost_max)").order("id", { ascending: false });
    if (error) return fail(res, error);
    res.json(data);
  } catch (e) { next(e); }
}

/**
 * body.images = ordered storage paths; the first is the main image (products.image_url),
 * the rest go to product_images. Omit `images` to leave images untouched.
 */
async function saveImages(productId, images) {
  const { error: delErr } = await supabase.from("product_images").delete().eq("product_id", productId);
  if (delErr) return delErr;
  const extras = images.slice(1).map((image_url, i) => ({ product_id: productId, image_url, sort_order: i + 1 }));
  if (!extras.length) return null;
  const { error } = await supabase.from("product_images").insert(extras);
  return error;
}

const cleanImages = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === "string" && x) : null);

export async function createProduct(req, res, next) {
  try {
    const images = cleanImages(req.body.images);
    if (images?.length) req.body.image_url = images[0];
    const { data, error: bad } = pickProduct(req.body, { partial: false });
    const { cost, error: badCost } = pickCost(req.body);
    if (bad || badCost) return res.status(400).json({ error: bad || badCost });
    const { data: row, error } = await supabase.from("products").insert(data).select().single();
    if (error) return fail(res, error);
    if (images) { const e = await saveImages(row.id, images); if (e) return fail(res, e); }
    const costError = await saveCost(row.id, cost);
    if (costError) return fail(res, costError);
    res.status(201).json(row);
  } catch (e) { next(e); }
}

export async function updateProduct(req, res, next) {
  try {
    const images = cleanImages(req.body.images);
    if (images?.length) req.body.image_url = images[0];
    const { data, error: bad } = pickProduct(req.body, { partial: true });
    const { cost, error: badCost } = pickCost(req.body);
    if (bad || badCost) return res.status(400).json({ error: bad || badCost });
    const { data: row, error } = await supabase.from("products").update(data).eq("id", req.params.id).select().single();
    if (error) return fail(res, error);
    if (images?.length) { const e = await saveImages(row.id, images); if (e) return fail(res, e); }
    const costError = await saveCost(req.params.id, cost);
    if (costError) return fail(res, costError);
    res.json(row);
  } catch (e) { next(e); }
}

/** PUT /api/admin/products/order { ids, unpin } — ids get positions 1, 2, 3…; unpin are cleared. */
export async function setProductOrder(req, res, next) {
  try {
    const { ids, unpin = [] } = req.body ?? {};
    const all = Array.isArray(ids) && Array.isArray(unpin) ? [...ids, ...unpin] : [];
    if (!all.length || all.length > 1000 || !all.every(Number.isInteger) || new Set(all).size !== all.length) {
      return res.status(400).json({ error: "ids and unpin must be lists of different product ids" });
    }
    const results = await Promise.all(all.map((id, i) => supabase.from("products").update({ position: i < ids.length ? i + 1 : null }).eq("id", id)));
    const failed = results.find((r) => r.error);
    if (failed) return fail(res, failed.error);
    res.json({ success: true });
  } catch (e) { next(e); }
}

/**
 * PATCH /api/admin/products/prices { ids, moq, price?, step_price?, old_price? } — one price for many kites.
 * `moq` is the pack size those prices are for (null: sold per piece), so a price never lands on another pack size.
 * Writes products only: orders keep their own copy of what was charged.
 */
export async function setBulkPrices(req, res, next) {
  try {
    const { ids, moq } = req.body ?? {};
    const data = {};
    for (const k of ["price", "step_price", "old_price"]) if (req.body?.[k] !== undefined) data[k] = req.body[k];
    const idsOk = Array.isArray(ids) && ids.length > 0 && ids.length <= 500 && ids.every(Number.isInteger) && new Set(ids).size === ids.length;
    const moqOk = moq === null || (Number.isInteger(moq) && moq > 0);
    // null only removes a struck-through price.
    const pricesOk = Object.entries(data).every(([k, v]) => (k === "old_price" && v === null) || (typeof v === "number" && v > 0 && v < 1e6));
    if (!idsOk || !moqOk || !Object.keys(data).length || !pricesOk || (moq === null && data.step_price !== undefined)) {
      return res.status(400).json({ error: "Pick kites and enter prices above 0" });
    }
    // One statement, so the group changes together or not at all. Manja has its own price table.
    let query = supabase.from("products").update(data).in("id", ids).is("variants", null);
    query = moq === null ? query.or("min_wholesale_qty.is.null,step_price.is.null") : query.eq("min_wholesale_qty", moq).not("step_price", "is", null);
    const { data: rows, error } = await query.select("id");
    if (error) return fail(res, error);
    res.json({ updated: rows.length });
  } catch (e) { next(e); }
}

export async function deleteProduct(req, res, next) {
  try {
    // order_items.product_id is ON DELETE SET NULL, so past orders keep their title/price snapshot.
    const { error } = await supabase.from("products").delete().eq("id", req.params.id);
    if (error) return fail(res, error);
    res.json({ success: true });
  } catch (e) { next(e); }
}

/** POST /api/admin/upload-url { filename } → signed URL so the browser uploads straight to Storage. */
export async function createUploadUrl(req, res, next) {
  try {
    const ext = String(req.body.filename ?? "").split(".").pop().toLowerCase();
    if (!["jpg", "jpeg", "png", "webp"].includes(ext)) return res.status(400).json({ error: "Only jpg, png or webp images" });
    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { data, error } = await supabase.storage.from(PRODUCT_BUCKET).createSignedUploadUrl(path);
    if (error) return fail(res, error);
    res.json({ path, token: data.token, bucket: PRODUCT_BUCKET });
  } catch (e) { next(e); }
}

// ── Orders ────────────────────────────────────────────────────────────────────

/** GET /api/admin/orders?status= — shortcut: no pagination (capped at 500), add it when orders grow. */
export async function listOrders(req, res, next) {
  try {
    let q = supabase.from("orders").select("*, order_items(id, title, qty, price, size, slug, admin_note, cost_min, cost_max, products(slug, image_url, kite_size, price, min_wholesale_qty, step_price))")
      .order("created_at", { ascending: false }).limit(500);
    if (req.query.status) q = q.eq("status", req.query.status);
    const { data, error } = await q;
    if (error) return fail(res, error);
    res.json(data);
  } catch (e) { next(e); }
}

/** PATCH /api/admin/order-items/:id/note { note } — the shop's private packing note; empty clears it. */
export async function setItemNote(req, res, next) {
  try {
    const { note } = req.body;
    if (typeof note !== "string" || note.length > 500) return res.status(400).json({ error: "Note must be text, up to 500 characters" });
    const { error } = await supabase.from("order_items").update({ admin_note: note.trim() || null }).eq("id", req.params.id);
    if (error) return fail(res, error);
    res.json({ success: true });
  } catch (e) { next(e); }
}

/** PATCH /api/admin/orders/:id/courier { cost } — what you paid to pack and send it; null clears it. */
export async function setCourierCost(req, res, next) {
  try {
    const { cost } = req.body;
    if (cost !== null && !(typeof cost === "number" && cost >= 0 && cost < 1e6)) return res.status(400).json({ error: "Cost must be a number, 0 or more" });
    const { error } = await supabase.from("orders").update({ courier_cost: cost }).eq("id", req.params.id);
    if (error) return fail(res, error);
    res.json({ success: true });
  } catch (e) { next(e); }
}

/** PATCH /api/admin/orders/:id/done { step: "packed" | "couriered", done } — the shop's private ticks; customers never see them. */
export async function setOrderDone(req, res, next) {
  try {
    const { step, done } = req.body;
    if (!["packed", "couriered"].includes(step) || typeof done !== "boolean") return res.status(400).json({ error: "step must be packed or couriered, done true or false" });
    const at = done ? new Date().toISOString() : null;
    const { error } = await supabase.from("orders").update({ [`${step}_at`]: at }).eq("id", req.params.id);
    if (error) return fail(res, error);
    res.json({ at });
  } catch (e) { next(e); }
}

export async function setOrderStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!ORDER_STATUSES.includes(status)) return res.status(400).json({ error: `status must be one of ${ORDER_STATUSES.join(", ")}` });
    const { error } = await supabase.from("orders").update({ status }).eq("id", req.params.id);
    if (error) return fail(res, error);
    res.json({ success: true });
  } catch (e) { next(e); }
}
