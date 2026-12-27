-- ============================================================
--  Migration : Fix spelling mistakes in product names and descriptions
--  Date      : 2026-12-27
--  Why       : customers see "Khambati", "uniqe" and "Multcolor" on the shop.
--  Affects   : products.title, products.description (data only; slugs/links unchanged)
--  Rollback  : n/a (spelling only)
-- ============================================================

-- Preview first (optional):
-- select id, title, description from public.products where concat_ws(' ', title, description) ~* 'khambati|uniqe|multcolor';

update public.products
set title       = replace(replace(replace(title,       'Khambati', 'Khambhati'), 'uniqe', 'unique'), 'Multcolor', 'Multicolor'),
    description = replace(replace(replace(description, 'Khambati', 'Khambhati'), 'uniqe', 'unique'), 'Multcolor', 'Multicolor')
where concat_ws(' ', title, description) ~ 'Khambati|uniqe|Multcolor';
