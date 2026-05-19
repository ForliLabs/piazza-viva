---
id: overview
title: API overview
description: PiazzaViva exposes 67 API routes — public, internal, admin, and webhooks.
---

# API overview

PiazzaViva exposes its functionality through **67 API routes** at `/api/*`. They fall into four families:

| Family | Base path | Auth | Audience |
|---|---|---|---|
| **Public API** | `/api/public/*` | API key | Third-party integrations, partners |
| **Internal API** | `/api/*` (everything else) | Session cookie | The PiazzaViva UI |
| **Admin API** | `/api/admin/*` | Admin API key | Platform admin |
| **Webhooks** | `/api/webhooks/*` | Provider signature | Stripe |

> Most users only ever consume the **Public API**. The internal routes power the PiazzaViva web app and aren't part of the stability contract.

## Base URL

- **Production:** `https://piazzaviva.it`
- **Development:** `http://localhost:3000`

## Response format

Every JSON response uses these shapes:

**Success:**
```json
{ "data": ..., "meta": { "limit": 20, "offset": 0, "total": 142 } }
```

**Error:**
```json
{ "error": "human-readable message", "code": "VALIDATION_FAILED" }
```

## Public API surface

Read-only endpoints, stable contract:

| Endpoint | Description |
|---|---|
| `GET /api/public/events` | List published events |
| `GET /api/public/events/[id]` | Fetch a single event |
| `GET /api/public/venues` | List venues |
| `GET /api/public/venues/[id]` | Fetch a venue with upcoming events |
| `GET /api/public/categories` | List category metadata |
| `GET /api/public/cities` | List active cities |

See [Events](./events.md), [Venues](./venues.md), [Tickets](./tickets.md), [Webhooks](./webhooks.md).

## Quick examples

```bash
# Set your API key
export PV_KEY="dev-key-123"

# List events in Forlì this weekend
curl -H "X-API-Key: $PV_KEY" \
  "https://piazzaviva.it/api/public/events?city=Forl%C3%AC&from=2025-07-12&to=2025-07-13"

# Get one event
curl -H "X-API-Key: $PV_KEY" \
  "https://piazzaviva.it/api/public/events/clx0abc123"

# List venues in Forlì
curl -H "X-API-Key: $PV_KEY" \
  "https://piazzaviva.it/api/public/venues?city=Forl%C3%AC"
```

## What's next

- [Authentication](./authentication.md) — get an API key and use it.
- [Events](./events.md) — the most-used endpoint family.
- [Rate limits](./rate-limits.md) — what to expect and how to back off.
- [Errors](./errors.md) — every error code with remediation.
