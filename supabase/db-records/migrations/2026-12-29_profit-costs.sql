-- Private costs for the admin profit calculator. Safe to run twice.
create table if not exists public.product_costs (
  product_id bigint primary key references public.products(id) on delete cascade,
  cost_min numeric not null check (cost_min >= 0),
  cost_max numeric not null check (cost_max >= cost_min)
);
alter table public.product_costs enable row level security; -- no policies: backend only

alter table public.order_items add column if not exists cost_min numeric, add column if not exists cost_max numeric;
alter table public.orders add column if not exists courier_cost numeric;

-- A new order line keeps the cost of that day.
create or replace function public.copy_item_cost() returns trigger language plpgsql as $$
begin
  select cost_min, cost_max into new.cost_min, new.cost_max from public.product_costs where product_id = new.product_id;
  return new;
end $$;
drop trigger if exists order_items_copy_cost on public.order_items;
create trigger order_items_copy_cost before insert on public.order_items for each row execute function public.copy_item_cost();

-- Older lines that have no cost take the first one you enter.
create or replace function public.fill_item_cost() returns trigger language plpgsql as $$
begin
  update public.order_items set cost_min = new.cost_min, cost_max = new.cost_max where product_id = new.product_id and cost_min is null;
  return new;
end $$;
drop trigger if exists product_costs_fill_items on public.product_costs;
create trigger product_costs_fill_items after insert or update on public.product_costs for each row execute function public.fill_item_cost();
