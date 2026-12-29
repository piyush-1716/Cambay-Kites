-- Private packing note per order line, written from Admin -> Orders. Safe to run twice.
alter table public.order_items add column if not exists admin_note text;
