-- ============================================================
--  Migration : Drop box pricing columns
--  Date      : 2026-12-27
--  Why       : the per-box charge was replaced by one flat delivery & packing charge (store_settings.delivery_charge).
--  Affects   : products.box_qty, products.box_charge
--  Rollback  : alter table public.products add column box_qty integer, add column box_charge numeric;
--  RUN ONLY AFTER the 2026-12-27 backend is deployed — the older backend still selects these columns.
-- ============================================================

alter table public.products
  drop column if exists box_qty,
  drop column if exists box_charge;
