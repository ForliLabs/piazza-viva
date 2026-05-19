---
id: project-tour
title: Project tour
description: A guided tour of the PiazzaViva codebase — where things live and why.
---

# Project tour

PiazzaViva is a single Next.js 16 application using the App Router. Everything — pages, APIs, cron, embeds, OG image generation — lives in one tree.

```
piazza-viva/
├── src/
│   ├── app/             # Routes (pages + API)
│   ├── components/      # 46 React components
│   ├── lib/             # 35 business-logic modules
│   ├── middleware.ts    # Edge middleware
│   └── generated/       # Prisma client output (artifact)
├── prisma/
│   ├── schema.prisma    # 22 data models
│   └── seed.ts          # Sample data for local dev
├── tests/
│   ├── unit/            # Vitest, 150+ unit tests
│   └── e2e/             # Playwright end-to-end tests
└── public/              # Static assets, PWA manifest
```

## `src/app` — routes

The App Router carries both pages and API routes.

| Folder | URL | Purpose |
|---|---|---|
| `page.tsx` | `/` | Landing feed |
| `events/` | `/events` | Listings + detail |
| `dashboard/` | `/dashboard` | Organizer back office |
| `admin/` | `/admin` | Platform admin |
| `map/`, `calendar/`, `feed/` | matching paths | Discovery views |
| `embed/` | `/embed` | Iframe widget builder |
| `api/` | `/api/*` | 67 server route handlers |

Inside `app/api/`, each subfolder is a resource — `events`, `tickets`, `venues`, `webhooks/stripe`, etc.

## `src/lib` — business logic

The 35 modules in `src/lib` are pure, testable, and import-safe from server components and API routes.

```text
auth.ts            Session cookies, PBKDF2 password hashing
db.ts              Prisma client (SQLite ↔ Turso via LibSQL adapter)
events.ts          In-process domain event bus (pub/sub)
security.ts        Rate limiting, CSRF, sanitization
validation.ts      Zero-dep validation helpers
ai.ts              OpenAI integration with heuristic fallbacks
tickets.ts         QR ticketing & door check-in
stripe.ts          Stripe Checkout
stripe-connect.ts  Marketplace payouts
notifications.ts   Multi-channel notification orchestrator
analytics.ts       Conversion funnel tracking
recommendations.ts Affinity-based recs
venues.ts          Venue intelligence graph
waitlist.ts        Capacity waitlist + demand signals
scrapers/          RSS adapters (ForlìToday, UniBO, Comune)
monitoring.ts      Metrics, alerts, Sentry
observability.ts   Structured logging, API metrics
jobs.ts            Background job queue with retry
```

Rule of thumb: **`lib/` never imports from `app/`**. It exposes functions that pages and APIs call.

## `prisma/schema.prisma` — data model

Twenty-two models cover users, events, attendance, tickets, payouts, venues, comments, follows, waitlist, demand, notifications, and reports.

The generator outputs to `src/generated/prisma` — that path is committed but is an artifact. Run `npx prisma generate` after every schema change.

## `middleware.ts` — the edge

Every request passes through `src/middleware.ts`:

- Adds a unique `X-Request-Id` for tracing.
- Applies security headers (CSP, HSTS, X-Frame-Options).
- Handles CORS for `/api/public/*` and `/api/embed/*`.
- Applies a sliding-window rate limit keyed by IP or API key.

## What's *not* here

PiazzaViva intentionally avoids:

- **A separate backend service.** Every endpoint lives in `src/app/api`.
- **A message broker.** The in-process event bus in `lib/events.ts` is enough; long-running work goes through `lib/jobs.ts` plus Vercel cron.
- **A custom auth provider.** Sessions are cookies + PBKDF2.

## Next: [environment variables →](./environment-variables.md)
