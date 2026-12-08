# Reservations release gate

- Preview is isolated by design. Public booking preview does not write or notify.
  The preview-only /admin/demo screen uses in-memory synthetic records and resets
  on reload. Real admin requests are denied in preview; regular admin routes
  still require authorization.
- In production set DATABASE_URL to the verified PostgreSQL database, not a
  local SQLite file. Backup and verify any existing reservations before any
  database change. Do not copy prisma/dev.db into production: it is a local
  fixture, not a source of production history.
- Apply prisma migrate deploy only against the explicitly checked database.
  The first migration requires an empty database or deliberate baselining of
  a matching schema. Do not use reset or db push on live data.
- Source approved room inventory, prices and settings before opening bookings.
  The existing seed has example rates and must not overwrite an existing room
  catalogue. Preview values are not sales prices.
- A booking is initially pending, not confirmed. Guest receipt requires a
  configured Resend key and sender domain, staff receipt also requires STAFF_EMAIL.
  Without a mail provider, the reference and pending state are still shown.
- Gate promotion on: rooms loaded from the intended durable database, admin
  auth, only one acceptance for parallel requests, preserving cancelled history,
  staff/guest receipt using test addresses, then a non-writing production smoke.
