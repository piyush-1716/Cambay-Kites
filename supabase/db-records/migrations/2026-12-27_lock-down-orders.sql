-- ============================================================
--  Migration : SECURITY - close public access to orders and customer data
--  Date      : 2026-12-27
--  Why       : old policies let anyone holding the public anon key read all orders, change any
--              order's total/status, and insert orders and items, bypassing the backend.
--  Affects   : RLS policies only (no data, tables or columns changed). Safe to re-run.
--  Rollback  : n/a (the old policies were unsafe; the backend's service key does not need them)
-- ============================================================

do $$
declare
  t text;
  p record;
begin
  foreach t in array array[
    'orders', 'order_items', 'payment_attempts', 'customers', 'contact_submissions',
    'special_inquiries', 'discount_codes', 'wholesale_tiers', 'users_legacy'
  ] loop
    if to_regclass('public.' || t) is null then continue; end if;
    -- drop every policy, whatever it is called: several scripts created them under different names
    for p in select policyname from pg_policies where schemaname = 'public' and tablename = t loop
      execute format('drop policy %I on public.%I', p.policyname, t);
    end loop;
    execute format('alter table public.%I enable row level security', t);
  end loop;
end $$;

-- Check: what the public can still do. Expect only SELECT on products/categories/product_images
-- (and stones) plus "own row" policies on profiles.
select tablename, policyname, cmd, roles, qual, with_check
from pg_policies
where schemaname = 'public'
order by tablename, cmd;
