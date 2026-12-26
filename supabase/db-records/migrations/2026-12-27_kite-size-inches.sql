-- ============================================================
--  Migration : Kite sizes stored as plain numbers (inches)
--  Date      : 2026-12-27
--  Why       : all kite sizes are in inches; the shop shows "27 inch", so the DB keeps just "27".
--              Live data had a mix of "27", "27 inch" and "27 Inch".
--  Affects   : products.kite_size (data only)
--  Rollback  : n/a (only the trailing unit word is removed; the number is unchanged)
-- ============================================================

-- Preview first (optional):
-- select id, kite_size from public.products where kite_size ~* '\s*(inch(es)?|in|"|″)\.?\s*$';

update public.products
set kite_size = nullif(regexp_replace(trim(kite_size), '\s*(inch(es)?|in|"|″)\.?$', '', 'i'), '')
where kite_size ~* '\s*(inch(es)?|in|"|″)\.?\s*$';
