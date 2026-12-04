-- ============================================================
--  Migration : Mark a user as admin (admin panel at /admin)
--  Date      : 2026-12-05
--  Why       : Backend requireAdmin checks JWT app_metadata.role = 'admin'
--  Affects   : auth.users.raw_app_meta_data (no schema change)
--  Rollback  : update auth.users set raw_app_meta_data = raw_app_meta_data - 'role' where email = '<ADMIN EMAIL>';
-- ============================================================

-- 1. Create the user first: Supabase Dashboard → Authentication → Users → Add user (email + password).
-- 2. Then run (replace the email). The admin must sign out/in again to get a fresh token.
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
where email = 'chunarapiyush10@gmail.com';

-- Product images: the admin upload uses the existing public "products" bucket via backend-signed upload URLs
-- (service key on the server), so no storage policy change is needed.
