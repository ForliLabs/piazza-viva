---
id: webhooks
title: Webhooks
description: Stripe webhook handler and the events PiazzaViva processes.
---

# Webhooks

PiazzaViva listens for a small set of inbound webhooks. Today, only Stripe is wired in.

## Stripe webhook

**Endpoint:** `POST /api/webhooks/stripe`

**Authentication:** Stripe signature verification using `STRIPE_WEBHOOK_SECRET`. Requests without a valid signature are rejected with `400`.

### Events processed

| Stripe event | Action |
|---|---|
| `checkout.session.completed` | Mint the ticket, send confirmation email, emit `ticket.paid` on the bus |
| `checkout.session.expired` | Release the reservation, free capacity |
| `payment_intent.payment_failed` | Mark the reservation `cancelled`, notify the buyer |
| `charge.refunded` | Update `Ticket.status='refunded'`, emit `ticket.refunded` |
| `account.updated` | Sync organizer `stripeOnboarded` and capability flags |
| `payout.paid` | Insert into `Payout` table for dashboard |
| `payout.failed` | Insert + raise an alert via `lib/monitoring.ts` |

Other events are acknowledged with `200` and a `noop` log line, so adding new Stripe events does not break the handler.

### Idempotency

Stripe may retry deliveries. The handler stores each `event.id` in a small dedup table (`StripeEventLog`) and short-circuits duplicates with `200`. Your subscribers therefore execute exactly once per Stripe event.

### Local testing

Use the Stripe CLI:

```bash
stripe listen --forward-to http://localhost:3000/api/webhooks/stripe
```

The CLI prints a `whsec_...` to use as `STRIPE_WEBHOOK_SECRET` in your dev `.env`. Trigger test events:

```bash
stripe trigger checkout.session.completed
stripe trigger charge.refunded
```

## Failure handling

If a subscriber throws:

- Stripe sees `200` (we always ack — Stripe retries amplify problems, not fix them).
- The error is logged with `event.id` for replay.
- Critical handlers (ticket mint, refund) enqueue a retry through `lib/jobs.ts` with backoff.

## Future webhooks

Planned integrations (not shipped):

- **Resend** — bounce / complaint handling.
- **Sentry** — issue notifications.
- **GitHub** — release announcements to the changelog.

All future webhooks follow the same pattern: shared-secret HMAC, dedup table, queue on failure.
