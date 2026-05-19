---
id: event-bus
title: Domain event bus
description: How PiazzaViva keeps modules decoupled with a tiny in-process pub/sub.
---

# Domain event bus

`src/lib/events.ts` is a 40-line module that powers most of PiazzaViva's cross-module wiring. It's a `Map<EventName, Set<Handler>>` with `subscribe`, `publish`, and `unsubscribe`.

## Why it exists

When a user buys a ticket, the system needs to:

- Send a confirmation email
- Update conversion analytics
- Re-rank the user's recommendations
- Increment the venue's "tickets sold" counter
- Trigger anti-fraud checks

Calling all five from the checkout webhook handler would couple everything. Instead, the handler does one thing:

```ts
import {bus} from '@/lib/events';

bus.publish('ticket.paid', {ticketId, userId, eventId, amountCents});
```

Five subscribers in five different modules handle their own piece. None know about the others.

## API

```ts
// Subscribe — typically at module top level
bus.subscribe('ticket.paid', async (payload) => {
  await sendTicketEmail(payload.ticketId);
});

// Publish — from anywhere
bus.publish('event.published', {eventId, organizerId});

// Synchronous variant for unit tests
bus.publishSync('test.event', {});
```

Handlers run in parallel via `Promise.all`. Failures are caught per-handler and logged through `lib/observability.ts` — one broken subscriber never kills the others.

## Available events

| Event | Payload | Published by |
|---|---|---|
| `user.registered` | `{userId, email}` | `lib/auth.ts` |
| `event.draft` | `{eventId, organizerId}` | `lib/events.ts` createEvent |
| `event.published` | `{eventId, organizerId}` | `lib/events.ts` publishEvent |
| `event.cancelled` | `{eventId}` | `lib/events.ts` cancelEvent |
| `ticket.reserved` | `{ticketId, userId, eventId}` | `lib/tickets.ts` (free events) |
| `ticket.paid` | `{ticketId, userId, eventId, amountCents}` | Stripe webhook |
| `ticket.refunded` | `{ticketId, userId, eventId}` | Stripe webhook |
| `ticket.checkedin` | `{ticketId, eventId}` | check-in API |
| `venue.claimed` | `{venueId, userId}` | `lib/venues.ts` |
| `comment.posted` | `{commentId, eventId, userId}` | `lib/social.ts` |
| `report.filed` | `{reportId, eventId}` | reports API |
| `notification.preferences.changed` | `{userId}` | profile API |

## Adding a subscriber

Create a module under `src/lib` and subscribe at load time:

```ts
// src/lib/audit.ts
import {bus} from './events';
import {logger} from './observability';

bus.subscribe('ticket.paid', (p) => {
  logger.info({event: 'ticket.paid', ...p});
});
```

Import the module once from a server-only entry point (a route handler or `instrumentation.ts`) so the subscription registers.

## Why not Kafka / Redis / NATS?

PiazzaViva is one Node process per Vercel region. Cross-region fan-out happens through the database, not a broker. The in-process bus:

- Is free, observable, and zero-config.
- Survives serverless cold starts (subscriptions register on import).
- Is enough until you're handling thousands of events per second.

If you ever outgrow it, the swap-out is mechanical: replace `bus.publish` with a producer call, keep the same payload shape, and run subscribers as separate workers.

## Testing

Subscribers are functions — test them directly:

```ts
import {bus} from '@/lib/events';
import {handleTicketPaid} from '@/lib/notifications';

describe('handleTicketPaid', () => {
  it('emails the buyer', async () => {
    await handleTicketPaid({ticketId: 't1', userId: 'u1', eventId: 'e1', amountCents: 1000});
    // assertions
  });
});
```

For integration tests, publish to the real bus and assert observed side effects.

## Next: [security →](./security.md)
