-- Lets the owner keep similar products off the home page. They stay in category pages, search and checkout.
-- Existing and new products default to shown. Safe to run twice.
-- Rollback: alter table public.products drop column show_on_home;
alter table public.products add column if not exists show_on_home boolean not null default true;
