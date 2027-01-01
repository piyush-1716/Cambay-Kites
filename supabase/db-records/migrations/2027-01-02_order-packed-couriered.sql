-- ============================================================
--  Migration : Private packed / couriered ticks on orders
--  Date      : 2027-01-02
--  Why       : The owner's own work list, apart from the order status
--  Affects   : public.orders
--  Rollback  : alter table public.orders drop column packed_at, drop column couriered_at;
-- ============================================================

alter table public.orders add column if not exists packed_at timestamptz;
alter table public.orders add column if not exists couriered_at timestamptz;
