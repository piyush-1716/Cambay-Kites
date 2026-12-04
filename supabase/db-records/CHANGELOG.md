# Database Changelog

Newest first. One entry per change. See [README.md](README.md) for the rules.

## 2026-12-05 — Switch to guest checkout (no DB change)
- **Migration:** none.
- **Why:** login/signup UI was hidden behind `AUTH_ENABLED = false` (`src/config/features.ts`).
- **DB impact checked:** `orders.user_id` is already nullable and `/api/orders/create` + `/api/orders/track` accept guests (track works with order id + email), so no schema or policy change was needed.
- **Applied:** n/a

<!-- Template:
## YYYY-MM-DD — title
- **Migration:** migrations/YYYY-MM-DD_name.sql
- **Why:** …
- **Changes:** …
- **Applied:** yes/no (date)
-->
