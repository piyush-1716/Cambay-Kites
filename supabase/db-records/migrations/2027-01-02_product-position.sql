-- ============================================================
--  Migration : Product position (manual order in the shop)
--  Date      : 2027-01-02
--  Why       : the owner picks which products show first on the home and category pages
--  Affects   : public.products
--  Rollback  : alter table public.products drop column if exists position;
-- ============================================================

alter table public.products add column if not exists position int check (position > 0);
