-- ============================================================
--  Migration : Pack pricing values for kites
--  Date      : 2026-12-26
--  Why       : kites are sold as 40 kites for `price`, +₹50 per 5 extra kites,
--              80 kites per courier box, +₹150 per extra box. Other products (manja, firki…) stay price × qty.
--  Affects   : products (data only) — run AFTER 2026-12-26_pack-pricing.sql
--  Rollback  : update public.products set min_wholesale_qty = null, step_price = null, box_qty = null, box_charge = null;
-- ============================================================

-- Kites category: pack pricing on
update public.products
set min_wholesale_qty = 40,
    step_price        = 50,
    box_qty           = 80,
    box_charge        = 150
where category_id = (select id from public.categories where slug = 'kites');

-- Everything else: plain pricing (step_price null = not a pack, so "Pack of 40 kites" never shows on manja/firki)
update public.products
set step_price = null, box_qty = null, box_charge = null
where category_id is distinct from (select id from public.categories where slug = 'kites');
