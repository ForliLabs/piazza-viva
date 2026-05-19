---
id: database
title: Database operations
description: Migrations, backups, and seeding on SQLite (dev) and Turso (prod).
---

# Database operations

PiazzaViva uses one Prisma schema against two backends:

| Environment | Driver | File |
|---|---|---|
| Dev | `better-sqlite3` | `prisma/dev.db` |
| Prod | `@libsql/client` (Turso) | remote |

## Migrations

### Development

`prisma db push` syncs the schema directly, no migration file. Use it freely while iterating:

```bash
npx prisma db push
```

When the schema is stable, generate a real migration:

```bash
npx prisma migrate dev --name describe-the-change
```

This creates `prisma/migrations/<timestamp>_describe_the_change/migration.sql` — commit it.

### Production

CI / deploy pipelines should run:

```bash
npx prisma migrate deploy
```

It applies committed migrations in order. **Never** run `migrate dev` against production.

### Schema changes are backward compatible

Aim for one release where the schema accepts both old and new code:

1. Release **N**: add new column nullable.
2. Release **N+1**: code uses the new column.
3. Release **N+2**: remove the old column (if needed).

This keeps rollbacks safe.

## Seeding

```bash
npx tsx prisma/seed.ts
```

The seed script:

- Creates a sample organizer, admin, and three regular users.
- Inserts ~50 real Forlì events spanning the next 90 days.
- Inserts ~15 venues.
- Wires sample comments and follows for realistic UI states.

Seeding is **idempotent against `email` and `externalId`** — re-running won't duplicate.

## Backups

### Turso

```bash
# Local dump
turso db shell piazzaviva ".dump" > backup-$(date +%F).sql

# Scheduled (cron on any small VM)
0 3 * * * turso db shell piazzaviva ".dump" | gzip > /backups/pv-$(date +\%F).sql.gz
```

Turso also offers point-in-time replication on paid tiers.

### Restore

```bash
turso db shell piazzaviva < backup-2025-07-15.sql
```

## Inspecting

```bash
# Local
npx prisma studio
# Opens http://localhost:5555

# Turso shell
turso db shell piazzaviva
```

## Common queries

Top organizers by ticket volume in the last 30 days:

```sql
SELECT u.name, COUNT(t.id) AS tickets_sold
FROM "Ticket" t
JOIN "Event" e ON e.id = t.eventId
JOIN "User" u ON u.id = e.organizerId
WHERE t.status = 'paid' AND t.createdAt > datetime('now', '-30 days')
GROUP BY u.id
ORDER BY tickets_sold DESC
LIMIT 10;
```

Event check-in rate:

```sql
SELECT e.title,
       COUNT(*) FILTER (WHERE t.checkedInAt IS NOT NULL) * 1.0 / COUNT(*) AS checkin_rate
FROM "Event" e
JOIN "Ticket" t ON t.eventId = e.id
WHERE t.status = 'paid' AND e.startDate < datetime('now')
GROUP BY e.id
ORDER BY e.startDate DESC
LIMIT 20;
```

## Performance

- Every foreign key has an index — already in the schema.
- Hot read paths (`/api/public/events` filtered queries) hit indices on `(city, status, startDate)` and `(organizerId, startDate)`.
- For >100k events, evaluate Turso read replicas. The LibSQL adapter supports replica reads with `syncUrl` configured in `lib/db.ts`.
