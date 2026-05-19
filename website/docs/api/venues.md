---
id: venues
title: Venues API
description: List, search, and fetch venue details.
---

# Venues API

Venues are first-class records with their own page, claim flow, and analytics.

## `GET /api/public/venues`

List venues, optionally filtered by city.

### Query parameters

| Param | Type | Default | Description |
|---|---|---|---|
| `city` | string | — | Filter by city |
| `q` | string | — | Search by name |
| `claimed` | `true` \| `false` | — | Only claimed or unclaimed |
| `limit` | int 1–100 | `20` | Page size |
| `offset` | int | `0` | Pagination |

### Request

```bash
curl -H "X-API-Key: $PV_KEY" \
  "https://piazzaviva.it/api/public/venues?city=Forl%C3%AC&limit=5"
```

### Response

```json
{
  "data": [
    {
      "id": "ven_456",
      "name": "Musei San Domenico",
      "city": "Forlì",
      "address": "Piazza Guido da Montefeltro 12",
      "latitude": 44.221,
      "longitude": 12.045,
      "category": "museum",
      "claimed": true,
      "upcomingEventCount": 8,
      "url": "https://piazzaviva.it/venues/ven_456"
    }
  ],
  "meta": {"limit": 5, "offset": 0, "total": 24}
}
```

## `GET /api/public/venues/[id]`

Fetch venue details plus upcoming events.

```bash
curl -H "X-API-Key: $PV_KEY" \
  "https://piazzaviva.it/api/public/venues/ven_456"
```

Returns the list item shape, plus:

| Field | Type | Description |
|---|---|---|
| `description` | string | Free-form description |
| `phone` | string \| null | If provided by claimant |
| `email` | string \| null | If provided by claimant |
| `website` | string \| null | If provided by claimant |
| `openingHours` | string \| null | Human-readable schedule |
| `tags` | string[] | "vibe" tags (e.g. `family-friendly`, `accessible`) |
| `upcomingEvents` | object[] | Next 10 events at this venue |

404 if not found.
