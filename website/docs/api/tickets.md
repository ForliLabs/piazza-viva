---
id: tickets
title: Tickets API
description: Internal endpoints for ticket reservation, lookup, and check-in.
---

# Tickets API

The ticket endpoints are **internal** — they require a session cookie, not an API key. They power the PiazzaViva web UI and organizer dashboards.

## `POST /api/tickets`

Reserve a ticket for a free event.

### Request

```http
POST /api/tickets HTTP/1.1
Cookie: pv_session=...
X-CSRF-Token: ...
Content-Type: application/json

{ "eventId": "clx0abc123", "quantity": 1 }
```

### Response

```json
{
  "data": {
    "id": "tkt_abc",
    "status": "reserved",
    "qrUrl": "https://piazzaviva.it/api/tickets/tkt_abc/qr.png",
    "event": { "id": "clx0abc123", "title": "Jazz in Piazza" }
  }
}
```

For paid events, use **`POST /api/checkout`** instead — that endpoint returns a Stripe Checkout URL.

## `POST /api/checkout`

Create a Stripe Checkout session for a paid event.

```http
POST /api/checkout HTTP/1.1
Cookie: pv_session=...
X-CSRF-Token: ...
Content-Type: application/json

{ "eventId": "clx0abc123", "quantity": 2 }
```

```json
{
  "data": {
    "sessionId": "cs_test_abc",
    "url": "https://checkout.stripe.com/c/pay/cs_test_abc"
  }
}
```

Redirect the user to `data.url`. Stripe handles the rest; the [Stripe webhook](./webhooks.md) finalizes the ticket.

## `GET /api/tickets`

List the current user's tickets.

```http
GET /api/tickets HTTP/1.1
Cookie: pv_session=...
```

```json
{
  "data": [
    {
      "id": "tkt_abc",
      "status": "paid",
      "event": { "id": "...", "title": "...", "startDate": "..." },
      "qrUrl": "https://piazzaviva.it/api/tickets/tkt_abc/qr.png",
      "checkedInAt": null
    }
  ]
}
```

## `GET /api/tickets/[id]/qr.png`

Returns a 256×256 PNG QR code. The QR payload is signed; the route is auth-gated to ticket owners and the organizer of the event.

## `POST /api/tickets/[id]/checkin`

Mark a ticket as checked-in. Restricted to the event's organizer (or admin).

```http
POST /api/tickets/tkt_abc/checkin HTTP/1.1
Cookie: pv_session=...
X-CSRF-Token: ...
```

```json
{ "data": { "checkedInAt": "2025-07-15T19:03:11.000Z" } }
```

Returns `409 Conflict` if the ticket is refunded, cancelled, or already checked in.

## `POST /api/tickets/[id]/refund`

Refund a paid ticket. Available to:

- The buyer (up to 24 h before event start, if the organizer opted in).
- The organizer.
- Admins.

Triggers Stripe refund with `reverse_transfer=true, refund_application_fee=true`.

```json
{ "data": { "status": "refunded" } }
```

## Error codes

| HTTP | code | Meaning |
|---|---|---|
| 400 | `EVENT_FULL` | Capacity reached — try the waitlist |
| 400 | `EVENT_PAST` | Event has already happened |
| 401 | `UNAUTHENTICATED` | Missing session |
| 403 | `FORBIDDEN` | Not your ticket / not your event |
| 409 | `ALREADY_CHECKED_IN` | Idempotent guard |
