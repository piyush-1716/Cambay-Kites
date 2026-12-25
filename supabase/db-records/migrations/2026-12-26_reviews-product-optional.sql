-- ============================================================
--  Migration : Reviews no longer need a product
--  Date      : 2026-12-26
--  Why       : Admin-added reviews are general (one review can cover several kites), so the
--              admin form has no Product field; product_id is null for those rows
--  Affects   : public.reviews.product_id (drop NOT NULL; FK + cascade unchanged)
--  Rollback  : delete from public.reviews where product_id is null;
--              alter table public.reviews alter column product_id set not null;
-- ============================================================

alter table public.reviews alter column product_id drop not null;

notify pgrst, 'reload schema';
