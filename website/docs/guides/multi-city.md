---
id: multi-city
title: Multi-city deployments
description: Run PiazzaViva for more than one city from a single deploy.
---

# Multi-city deployments

PiazzaViva is built city-aware from day one. Every event, venue, and user record carries a `city` field; the discovery surfaces (feed, map, calendar) filter by city automatically.

## How a city is defined

A "city" is a string slug stored on:

- `Event.city`
- `Venue.city`
- `User.cityPreference` (optional)

The canonical list lives in `src/lib/cities.ts`:

```ts
export const CITIES = [
  {slug: 'forli', name: 'Forlì', center: {lat: 44.222, lng: 12.04}, radiusKm: 25},
  {slug: 'cesena', name: 'Cesena', center: {lat: 44.137, lng: 12.243}, radiusKm: 20},
  // ...
];
```

To add a city, append a record. No schema migration needed.

## URL structure

The default deploy uses query strings:

```
/events?city=Forl%C3%AC
```

For a subdomain-per-city setup (`forli.piazzaviva.it`, `cesena.piazzaviva.it`), set `NEXT_PUBLIC_DEFAULT_CITY` per deployment and configure DNS to point each subdomain at the same Vercel project. The middleware reads the host header and pins the default filter to that city.

## City switching

Logged-in users have a `cityPreference`. Anonymous visitors get a city from their IP (Vercel's `x-vercel-ip-city` header) or default to Forlì. The header `<CitySwitcher>` lets them change manually.

## Operations

For a multi-city launch:

| Concern | Approach |
|---|---|
| Scrapers | One adapter per source per city (e.g. `forlitoday`, `cesenatoday`) |
| Cron | Single cron drains all city queues |
| Notifications | Per-user `cityPreference` filters digest content |
| Analytics | `EventView.city` groups dashboards |
| Stripe | Single PiazzaViva account; each organizer keeps their own Connect account |

## Capacity math

A single Vercel deploy + a single Turso database handle the entire Romagna corridor comfortably (Forlì + Cesena + Ravenna + Rimini ≈ 600k inhabitants). Past that, partition by region rather than by city — multiple deploys reading separate Turso databases.

## Going beyond Italy

The data model and code are not Italian-specific. Replace category slugs, the default locale, and the i18n catalog (`src/lib/i18n/`) and you have a deployment for any country.

Things that *are* Italy-specific:

- The fattura elettronica data generator.
- The PagoPA integration hooks (stubs today).
- The default currency (`EUR`).
- The verification tiers (`municipal_partner` matches Italian comune structures).

Refactoring these is straightforward; we accept PRs.
