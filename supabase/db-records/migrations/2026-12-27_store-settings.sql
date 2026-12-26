-- ============================================================
--  Migration : Store settings + kites MOQ 20
--  Date      : 2026-12-27
--  Why       : delivery/packing charge, minimum kites per order and contact details are edited in
--              Admin → Settings and shown live (no redeploy). Kites now sell 20 at a time, kites-only price.
--  Affects   : new table store_settings (one row); products.min_wholesale_qty for kites
--  Rollback  : drop table if exists public.store_settings;
--              update public.products set min_wholesale_qty = 40 where category_id = (select id from public.categories where slug = 'kites');
-- ============================================================

create table if not exists public.store_settings (
  id               int primary key default 1 check (id = 1),   -- exactly one row
  delivery_charge  numeric not null default 200 check (delivery_charge >= 0),  -- added once per order
  min_order_kites  int     not null default 100 check (min_order_kites >= 0),  -- whole-cart minimum
  phone            text    not null default '',
  whatsapp         text    not null default '',  -- digits with country code, e.g. 919724617640
  email            text    not null default '',
  address          text    not null default '',
  updated_at       timestamptz not null default now()
);

-- Backend (service key) only, like the other admin-managed tables.
alter table public.store_settings enable row level security;

insert into public.store_settings (id, delivery_charge, min_order_kites, phone, whatsapp, email, address)
values (1, 200, 100, '9724617640', '919724617640', 'info@khambhatikites.shop',
        'Workshop: Chitari Bazaar, Khambhat, Anand District, Gujarat — 388620, India')
on conflict (id) do nothing;

-- Kites: 20 kites per design minimum; `price` is now the kites-only price for those 20 (update prices in Admin).
update public.products
set min_wholesale_qty = 20
where category_id = (select id from public.categories where slug = 'kites');
