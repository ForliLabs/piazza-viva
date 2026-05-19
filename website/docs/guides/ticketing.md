---
id: ticketing
title: Ticketing
description: Free RSVPs, paid tickets, refunds, and door check-in.
---

# Ticketing

PiazzaViva supports two ticket types out of the box:

1. **Free RSVP** — reservation only, no payment.
2. **Paid ticket** — Stripe Checkout, marketplace commission, payout to organizer.

Both produce a signed QR code that works at the door.

## Free RSVP

```mermaid
sequenceDiagram
    U->>App: POST /api/tickets {eventId}
    App->>tickets.ts: reserveFree()
    tickets.ts->>Prisma: create Ticket(status=reserved)
    tickets.ts->>Bus: emit('ticket.reserved')
    App-->>U: ticket id + QR
```

Free events skip Stripe entirely. The ticket is immediately valid.

## Paid ticket

```mermaid
sequenceDiagram
    U->>App: POST /api/checkout {eventId, qty}
    App->>Stripe: create Checkout Session
    Stripe-->>U: hosted payment
    U->>Stripe: pay
    Stripe->>App: webhook checkout.session.completed
    App->>tickets.ts: mintTicket()
    tickets.ts->>Prisma: create Ticket(status=paid)
    tickets.ts->>Resend: send confirmation email
```

Paid tickets reserve briefly during the Checkout window, then either convert (on `checkout.session.completed`) or expire (on `checkout.session.expired`).

## Pricing & commission

PiazzaViva uses Stripe Connect's **destination charge** model:

- Customer pays gross amount.
- PiazzaViva collects `application_fee_amount` (commission).
- Stripe deducts processing fees.
- Net is settled to the organizer's connected account.

Commission per tier:

| `verificationTier` | Commission |
|---|---|
| `unverified` | not allowed to charge |
| `verified` | 5% |
| `municipal_partner` | 3% |
| `featured_partner` | 2% |

Override per-organizer via `User.commissionRate`.

## Refunds

```ts
// from lib/tickets.ts
export async function refundTicket(ticketId: string, reason?: string) { /* ... */ }
```

Triggered:

- Automatically when an event is cancelled.
- Manually by an admin from `/admin/refunds`.
- Self-service by the buyer up to 24h before the event (only if the organizer opted in).

Stripe issues the refund to the original payment method. The `Ticket.status` flips to `refunded` and the QR is invalidated.

## QR codes

Each ticket carries a QR whose payload is:

```json
{"tid":"ticket_abc123","eid":"event_xyz","exp":1735689600}
```

…signed with the platform's HMAC key. The check-in page can validate **offline** because the public key is embedded at page load.

The QR is rendered by [`qrcode`](https://www.npmjs.com/package/qrcode) at 256×256 PNG. A ticket page is fully printable.

## Capacity & waitlist

When `Event.capacity` is set and reached, new reservations land in `Waitlist`. When someone refunds or cancels, the next person on the waitlist is notified with a 15-minute claim window. After 15 minutes, the slot rolls to the next person.

## Italian fattura

`lib/tickets.ts` exposes `generateFatturaData(ticketId)` returning a JSON payload compatible with Italian electronic invoicing platforms. PiazzaViva doesn't submit invoices directly — it provides the structured data your accounting tool needs.

## API reference

See [`/api/tickets`](../api/tickets.md) for endpoint details.
