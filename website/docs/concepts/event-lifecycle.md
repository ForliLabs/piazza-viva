---
id: event-lifecycle
title: Event lifecycle
description: How an event moves from draft to published to checked-in.
---

# Event lifecycle

An event in PiazzaViva moves through a handful of states. Each transition publishes a domain event on the bus, which triggers downstream effects (notifications, analytics, AI enrichment, scrapers).

```mermaid
stateDiagram-v2
    [*] --> draft : organizer creates
    draft --> published : organizer publishes
    published --> cancelled : organizer cancels
    published --> archived : end date passes
    cancelled --> [*]
    archived --> [*]
```

## State diagram

| State | Visible to public? | Tickets sellable? | Notifications fire? |
|---|---|---|---|
| `draft` | ❌ | ❌ | ❌ |
| `published` | ✅ | ✅ | ✅ |
| `cancelled` | grayed out | ❌ (refunds issued) | refund + cancel email |
| `archived` (end-date passed) | ✅ read-only | ❌ | post-event memory + photos |

## Publishing flow

```mermaid
sequenceDiagram
    participant O as Organizer
    participant A as POST /api/events
    participant L as lib/events
    participant Bus as events bus
    participant AI as lib/ai
    participant N as lib/notifications

    O->>A: title, date, venue, price
    A->>L: createEvent()
    L->>L: validate + persist draft
    O->>A: PATCH status=published
    A->>L: publishEvent()
    L->>Bus: emit('event.published')
    par fan-out
        Bus->>AI: classify + enhance
        Bus->>N: notify followers
        Bus->>L: index for search
    end
    L-->>A: 200 OK
    A-->>O: published event
```

## Ticketing flow

```mermaid
sequenceDiagram
    participant U as User
    participant W as Web app
    participant C as /api/checkout
    participant S as Stripe
    participant H as /api/webhooks/stripe
    participant T as lib/tickets

    U->>W: click "Acquista"
    W->>C: POST {eventId}
    C->>S: create Checkout session
    S-->>U: hosted payment page
    U->>S: pay
    S->>H: checkout.session.completed
    H->>T: mintTicket()
    T->>T: generate signed QR
    T->>U: email + dashboard entry
```

## Door check-in

The check-in flow is intentionally offline-friendly:

1. The organizer opens `/dashboard/events/[id]/checkin` on a phone.
2. The page is a PWA — it loads tickets ahead of time.
3. Scanning the QR validates the signature **locally**, then attempts a network call to mark `checkedInAt`.
4. If offline, check-ins queue in `localStorage` and replay when network returns.

## Cancellation & refunds

Cancelling a published event:

1. Sets `status='cancelled'` on the `Event`.
2. Publishes `event.cancelled` on the bus.
3. The subscriber iterates `Ticket.where({status:'paid'})`, refunds via Stripe, sets `status='refunded'`.
4. Sends a cancellation email to every ticket holder.

If the organizer's Stripe Connect account is missing or restricted, refunds queue in `lib/jobs.ts` with exponential retry.

## Archival

When `endDate` passes, the event is read-only. Subscribers wake up to:

- Generate an **event memory** (post-event summary) via `lib/memory.ts`.
- Open the photo upload window for the next 72 hours.
- Update venue analytics (foot traffic, conversion).
- Surface in the user's `/profile/history`.

## Recurrence

Recurring events (weekly markets, monthly meetups) use `recurrenceRule` — an RFC 5545 RRULE string. `lib/recurrence.ts` expands instances on demand for the next 90 days. Each instance gets its own row, so tickets, attendance, and analytics work normally.

## Next: [event bus →](./event-bus.md)
