-- Data only: private cost per kite by size (inches). Existing order lines take it through the trigger.
insert into public.product_costs (product_id, cost_min, cost_max)
select p.id, c.lo, c.hi
from public.products p
join (values ('27', 6, 7), ('30', 10, 12), ('34', 12, 20), ('42', 25, 30)) as c(size, lo, hi) on p.kite_size = c.size
on conflict (product_id) do update set cost_min = excluded.cost_min, cost_max = excluded.cost_max;
