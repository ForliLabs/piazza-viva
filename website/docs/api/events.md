---
id: events
title: Events API
description: List, search, and retrieve events.
---

# Events API

The events endpoints are the heart of the public API.

## `GET /api/public/events`

List published events with filtering, sorting, and pagination.

### Query parameters

| Param | Type | Default | Description |
|---|---|---|---|
| `city` | string | — | Filter by city name |
| `category` | string | — | Filter by category slug |
| `organizer` | string (id) | — | Pin to one organizer |
| `venue` | string (id) | — | Pin to one venue |
| `from` | ISO date | now | Start window (inclusive) |
| `to` | ISO date | +90 days | End window (inclusive) |
| `q` | string | — | Full-text search across title + description |
| `priceMax` | int (cents) | — | Upper price bound |
| `sort` | `date` \| `popular` | `date` | Ordering |
| `limit` | int 1–100 | `20` | Page size |
| `offset` | int | `0` | Pagination offset |

### Request

```bash
curl -H "X-API-Key: $PV_KEY" \
  "https://piazzaviva.it/api/public/events?city=Forlì&category=musica&limit=2"
```

### Response

```json
{
  "data": [
    {
      "id": "clx0abc123",
      "title": "Jazz in Piazza",
      "description": "Una serata di standard jazz...",
      "summary": "Concerto jazz gratuito in Piazza Saffi.",
      "category": "musica",
      "city": "Forlì",
      "venue": {
        "id": "ven_456",
        "name": "Piazza Saffi",
        "address": "Piazza Saffi, Forlì",
        "latitude": 44.2225,
        "longitude": 12.0408
      },
      "organizer": {
        "id": "org_789",
        "name": "Comune di Forlì",
        "verificationTier": "municipal_partner"
      },
      "startDate": "2025-07-15T19:00:00.000Z",
      "endDate": "2025-07-15T23:00:00.000Z",
      "priceCents": 0,
      "currency": "EUR",
      "capacity": 500,
      "ticketsAvailable": 412,
      "url": "https://piazzaviva.it/events/clx0abc123",
      "imageUrl": "https://cdn.piazzaviva.it/events/clx0abc123/cover.jpg"
    }
  ],
  "meta": {"limit": 2, "offset": 0, "total": 47}
}
```

## `GET /api/public/events/[id]`

Fetch a single event with full detail (description, tags, photos, related events).

```bash
curl -H "X-API-Key: $PV_KEY" \
  "https://piazzaviva.it/api/public/events/clx0abc123"
```

Returns the same shape as the list item, with these additional fields:

| Field | Type | Description |
|---|---|---|
| `tags` | string[] | AI-generated tags |
| `descriptionHtml` | string | Sanitized HTML rendering |
| `photos` | object[] | Post-event photos (if any) |
| `relatedEvents` | object[] | Up to 3 similar upcoming events |

404 if the event doesn't exist or isn't published.

## `GET /api/public/events/[id]/ical`

Returns an `.ics` file for calendar import. No API key required — the URL itself is unguessable per-event.

```bash
curl "https://piazzaviva.it/api/public/events/clx0abc123/ical"
```

## Categories

The full slug list:

```
musica · cultura · sport · food · università · civico · famiglia · sostenibilità · libri
```

Use `GET /api/public/categories` for canonical metadata (display name, icon, accent color).
