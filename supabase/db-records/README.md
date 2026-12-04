# Database records (Supabase)

This folder is the single place that documents **what the database looks like and how it changed**.

## Rule: every DB change gets recorded, every time
When you change anything in Supabase (table, column, index, RLS policy, function, trigger, storage bucket, seed/data fix):

1. Put the SQL in a new file: `migrations/YYYY-MM-DD_short-name.sql` (use `migrations/_TEMPLATE.sql`).
2. Add one entry at the top of [CHANGELOG.md](CHANGELOG.md).
3. Update [SCHEMA_OVERVIEW.md](SCHEMA_OVERVIEW.md) if tables/columns/policies changed.
4. Run the SQL in Supabase (SQL Editor), then tick "Applied" in the changelog entry.

Never edit an old migration file – add a new one that fixes it.

## Older SQL
Pre-existing scripts live in `../../sql queries/` and `../special_inquiries_schema.sql`. They are kept as history; new work goes only in `migrations/`.
