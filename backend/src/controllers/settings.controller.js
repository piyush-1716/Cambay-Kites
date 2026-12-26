/**
 * backend/src/controllers/settings.controller.js
 * The one-row store_settings table: delivery charge, order minimum and contact details (all public info).
 * Read by the shop and by order creation; written only from Admin → Settings.
 */

import { supabase } from "../lib/supabase.js";

const COLUMNS = "delivery_charge, min_order_kites, phone, whatsapp, email, address";

/** Used by createOrder too, so the charge and minimum are always the saved ones. */
export async function loadSettings() {
  const { data, error } = await supabase.from("store_settings").select(COLUMNS).eq("id", 1).single();
  if (error) throw new Error(`Failed to load store settings: ${error.message}`);
  return data;
}

/** GET /api/settings */
export async function getSettings(_req, res, next) {
  try {
    res.set("Cache-Control", "public, max-age=60");
    res.json(await loadSettings());
  } catch (e) { next(e); }
}

/** PUT /api/admin/settings */
export async function updateSettings(req, res, next) {
  try {
    const b = req.body ?? {};
    const delivery_charge = Number(b.delivery_charge);
    const min_order_kites = Number(b.min_order_kites);
    const text = (v, max) => String(v ?? "").trim().slice(0, max);
    const row = {
      delivery_charge, min_order_kites,
      phone: text(b.phone, 20),
      whatsapp: text(b.whatsapp, 20),
      email: text(b.email, 120),
      address: text(b.address, 300),
      updated_at: new Date().toISOString(),
    };
    if (!(delivery_charge >= 0)) return res.status(400).json({ error: "Delivery charge must be a number ≥ 0" });
    if (!Number.isInteger(min_order_kites) || min_order_kites < 0) return res.status(400).json({ error: "Minimum kites must be a whole number ≥ 0" });
    if (!/^\d{10,15}$/.test(row.whatsapp)) return res.status(400).json({ error: "WhatsApp number: digits only, with country code (e.g. 919724617640)" });
    if (row.email && !/^\S+@\S+\.\S+$/.test(row.email)) return res.status(400).json({ error: "Email looks invalid" });

    const { data, error } = await supabase.from("store_settings").update(row).eq("id", 1).select(COLUMNS).single();
    if (error) return res.status(500).json({ error: error.message });
    res.json(data);
  } catch (e) { next(e); }
}
