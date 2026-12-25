-- ============================================================
--  Migration : Create reviews + review_images tables
--  Date      : 2026-12-26
--  Why       : Backend reviews API + admin Reviews tab use them, but they never existed
--              (error: "Could not find the table 'public.reviews' in the schema cache")
--  Affects   : new tables public.reviews, public.review_images (RLS on, no policies)
--  Rollback  : drop table if exists public.review_images; drop table if exists public.reviews;
-- ============================================================

create table if not exists public.reviews (
  id            bigint generated always as identity primary key,
  product_id    bigint not null references public.products(id) on delete cascade,
  user_id       uuid references auth.users(id) on delete set null,   -- null = added by admin
  reviewer_name text not null,
  rating        smallint not null check (rating between 1 and 5),
  title         text,
  body          text,
  verified      boolean not null default false,
  source        text not null default 'user' check (source in ('user', 'admin')),
  created_at    timestamptz not null default now()                   -- admin may set a past date
);

create index if not exists reviews_product_id_idx on public.reviews (product_id);
create index if not exists reviews_created_at_idx on public.reviews (created_at desc);
-- one review per customer per product (admin rows have user_id null, so they are not limited)
create unique index if not exists reviews_product_user_uniq on public.reviews (product_id, user_id) where user_id is not null;

create table if not exists public.review_images (
  id          bigint generated always as identity primary key,
  review_id   bigint not null references public.reviews(id) on delete cascade,
  image_url   text not null,                                         -- full public URL
  sort_order  int not null default 0,
  created_at  timestamptz not null default now()
);

create index if not exists review_images_review_id_idx on public.review_images (review_id);

-- All reads/writes go through the backend with the service key (bypasses RLS),
-- so RLS is on with no policies: the anon key cannot read or write these tables directly.
alter table public.reviews enable row level security;
alter table public.review_images enable row level security;

-- Make the API see the new tables immediately (fixes the "schema cache" error).
notify pgrst, 'reload schema';
