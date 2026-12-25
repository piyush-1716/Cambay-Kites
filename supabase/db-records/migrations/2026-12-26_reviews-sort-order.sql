-- ============================================================
--  Migration : Admin-controlled display order for reviews
--  Date      : 2026-12-26
--  Why       : Admin Reviews tab has up/down arrows to choose which review appears first
--  Affects   : public.reviews (new column sort_order + index)
--  Rollback  : drop index if exists reviews_sort_order_idx; alter table public.reviews drop column if exists sort_order;
-- ============================================================

-- Lower number shows first (home carousel + product pages). Ties fall back to newest created_at.
alter table public.reviews add column if not exists sort_order int not null default 0;

create index if not exists reviews_sort_order_idx on public.reviews (sort_order, created_at desc);

notify pgrst, 'reload schema';
