-- Manja prices by length and cord: [{ "length": "2500 var (250 gm)", "cord": "9 Cord", "price": 800 }].
-- null = no options (kites and everything else). Publicly readable, so never store supplier costs here.
-- Safe to run twice. Rollback: alter table public.products drop column variants;
alter table public.products add column if not exists variants jsonb;
