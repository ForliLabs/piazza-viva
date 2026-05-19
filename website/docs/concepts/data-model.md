---
id: data-model
title: Data model
description: PiazzaViva's Prisma schema — 22 models across 5 domains.
---

# Data model

The Prisma schema in `prisma/schema.prisma` defines **22 models**, organized into five domains:

- **Identity & auth** — `User`, `Session`, `OrganizerVerification`
- **Events** — `Event`, `EventAttendance`, `EventView`, `EventPhoto`, `EventReport`, `Recommendation`
- **Ticketing & money** — `Ticket`, `Payout`
- **Social & demand** — `Comment`, `Follow`, `Waitlist`, `EventRequest`, `EventPledge`
- **Operations** — `Venue`, `Notification`, `NotificationPreference`, `PushSubscription`, `Job`

## Entity-relationship overview

```mermaid
erDiagram
    User ||--o{ Session : has
    User ||--o{ Event : organizes
    User ||--o{ EventAttendance : attends
    User ||--o{ Ticket : purchases
    User ||--o{ Comment : writes
    User ||--o{ Follow : follows
    User ||--o{ Waitlist : joins
    User ||--o{ EventRequest : requests
    User ||--o{ EventPledge : pledges
    User ||--o{ OrganizerVerification : applies
    User ||--o{ Payout : earns
    User ||--o{ Venue : claims

    Event ||--o{ EventAttendance : has
    Event ||--o{ Ticket : sells
    Event ||--o{ EventView : tracks
    Event ||--o{ Comment : receives
    Event ||--o{ EventPhoto : showcases
    Event ||--o{ EventReport : reported_by
    Event }o--|| Venue : at

    Venue ||--o{ Event : hosts
```

## Key fields

### `User`

```ts
{
  id: string;
  email: string;             // unique
  name: string | null;
  passwordHash: string | null;
  role: 'user' | 'organizer' | 'admin';
  verificationTier: 'unverified' | 'verified' | 'municipal_partner' | 'featured_partner';
  stripeAccountId: string | null;
  stripeOnboarded: boolean;
  commissionRate: number | null;   // null → default 5%
  interests: string | null;        // comma-separated category slugs
  calendarToken: string | null;    // for /api/calendar feeds
}
```

`role` is the authorization level; `verificationTier` controls trust signals and commission rates (see [Run an event](../guides/run-an-event.md)).

### `Event`

```ts
{
  id: string;
  title: string;
  description: string;
  category: string;           // slug: musica, cultura, sport, ...
  city: string;
  venueId: string | null;
  venueName: string;          // denormalized fallback
  address: string;
  latitude: number | null;
  longitude: number | null;
  startDate: Date;
  endDate: Date | null;
  capacity: number | null;
  priceCents: number;         // 0 = free
  currency: string;           // 'EUR'
  status: 'draft' | 'published' | 'cancelled';
  organizerId: string;
  aiClassified: boolean;      // true if lib/ai.ts has touched it
  recurrenceRule: string | null;
  source: string | null;      // 'manual' | 'forlitoday' | 'unibo' | ...
}
```

### `Ticket`

```ts
{
  id: string;
  eventId: string;
  userId: string;
  status: 'reserved' | 'paid' | 'cancelled' | 'refunded';
  priceCents: number;
  stripeSessionId: string | null;
  stripePaymentIntentId: string | null;
  qrCode: string;             // signed payload
  checkedInAt: Date | null;
  createdAt: Date;
}
```

A ticket's QR code is a signed payload (not just the ID), so a leaked ticket image alone can't impersonate another ticket without the signing key.

### `Venue`

Venues are first-class. Once an organizer **claims** a venue (`claimedById`), they can publish on its behalf and see venue-level analytics. Unclaimed venues are still searchable and host events through the denormalized `venueName`.

## Storage backend

| Environment | Driver | Where |
|---|---|---|
| Local dev | `better-sqlite3` via Prisma | `prisma/dev.db` |
| Production | `@libsql/client` + `@prisma/adapter-libsql` | Turso (Paris region) |

The Prisma model is identical across both — only the connection wrapper changes.

## Migrations

Use `prisma db push` for development and `prisma migrate` for production:

```bash
# Dev — applies the current schema directly
npx prisma db push

# Prod — generates and applies a migration file
npx prisma migrate dev --name add-event-recurrence
npx prisma migrate deploy
```

## Querying

Always import the Prisma client from `@/lib/db`:

```ts
import {prisma} from '@/lib/db';

const events = await prisma.event.findMany({
  where: {status: 'published', city: 'Forlì'},
  orderBy: {startDate: 'asc'},
  take: 20,
});
```

Direct imports from `@/generated/prisma` work, but `lib/db.ts` wires the LibSQL adapter and is the only path that works in both environments.

## Next: [event lifecycle →](./event-lifecycle.md)
