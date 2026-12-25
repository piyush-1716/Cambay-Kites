-- ============================================================
--  Migration : Pack pricing (MOQ + per-5 kite price + box charge)
--  Date      : 2026-12-26
--  Why       : price is for min_wholesale_qty pcs (1 box, delivery incl.); buyers add kites in 5s,
--              each extra courier box adds a packing/delivery charge. Formula: backend/src/lib/packPrice.js
--  Affects   : products (3 new nullable columns)
--  Rollback  : alter table public.products drop column if exists step_price,
--              drop column if exists box_qty, drop column if exists box_charge;
-- ============================================================

alter table public.products
  add column if not exists step_price numeric check (step_price >= 0),  -- price for every 5 extra kites; null = not a pack product
  add column if not exists box_qty    integer check (box_qty > 0),      -- kites per courier box; null = no box charge
  add column if not exists box_charge numeric check (box_charge >= 0);  -- packing + delivery per extra box

comment on column public.products.min_wholesale_qty is 'Pieces included in price (MOQ). With step_price set, the product is sold in packs.';
