---
id: architecture
title: Architecture
description: How PiazzaViva is wired together — App Router, lib modules, event bus, and Prisma.
---

# Architecture

PiazzaViva is a monolithic Next.js application built around three layers: a thin edge, an App Router that owns pages and APIs, and a set of pure library modules that hold the business logic. Persistence is a single Prisma schema that targets SQLite locally and Turso (LibSQL) in production.

```mermaid
graph TB
    subgraph Client["Browser / PWA"]
        Pages["25 Pages (SSR + Client)"]
        SW["Service Worker (offline)"]
    end

    subgraph Edge["Edge"]
        MW["middleware.ts<br/>headers · CORS · rate limit"]
    end

    subgraph App["App Router"]
        P["Pages"]
        API["67 API routes"]
        Cron["Cron (/api/cron)"]
        Webhooks["Webhooks"]
        SSE["SSE live status"]
    end

    subgraph Lib["lib/ — 35 modules"]
        Auth["auth"]
        EvBus["events (bus)"]
        AI["ai"]
        Tickets["tickets"]
        Stripe["stripe + connect"]
        Venues["venues"]
        Notif["notifications"]
        Jobs["jobs"]
        Scrapers["scrapers/*"]
        Obs["monitoring + observability"]
    end

    subgraph Data["Data"]
        Prisma["Prisma ORM (22 models)"]
        SQLite["SQLite (dev)"]
        Turso["Turso/LibSQL (prod)"]
    end

    subgraph Ext["External"]
        StripeX["Stripe"]
        OpenAI["OpenAI"]
        Resend["Resend"]
        Sentry["Sentry"]
        OSM["OpenStreetMap"]
    end

    Client --> Edge --> App
    App --> Lib
    Lib --> Prisma --> SQLite
    Prisma --> Turso
    Lib --> StripeX
    Lib --> OpenAI
    Lib --> Resend
    Obs --> Sentry
    Pages --> OSM
```

## Design principles

1. **One process, one deploy.** No separate API service. The App Router carries everything.
2. **Pure lib, thin routes.** Route handlers parse input, call a lib function, format the response. All real logic is in `lib/`.
3. **Graceful degradation.** Missing env vars (Stripe, OpenAI, Resend) disable a feature; they never crash the app.
4. **Event-driven internally.** Domain events flow through `lib/events.ts`. Subscribers handle side effects (notifications, analytics, AI enrichment) so handlers stay decoupled.
5. **Edge-aware.** Security headers, CORS, request IDs, and rate limiting all live in `middleware.ts` so every route gets them for free.

## Request lifecycle

```mermaid
sequenceDiagram
    participant U as User
    participant E as Edge (middleware.ts)
    participant R as Route handler
    participant L as lib/*
    participant DB as Prisma
    participant B as Event bus

    U->>E: HTTP request
    E->>E: assign request ID, headers
    E->>E: rate-limit check
    E->>R: forward
    R->>L: call domain function
    L->>DB: query / mutate
    L->>B: publish domain event
    B-->>L: subscribers (notifications, analytics)
    L-->>R: return value
    R-->>U: JSON response
```

## Why these choices

### Next.js App Router

A single deploy unit keeps the surface area small. Server Components render the bulk of pages; client components are opt-in via `"use client"`. API routes use the standard `Request`/`Response` web platform — no custom RPC.

### Prisma + LibSQL adapter

SQLite locally means *no Docker, no migrations setup, no waiting*. The LibSQL adapter swaps the driver in production without changing application code — same schema, same queries, same generated client.

### In-process event bus

Replacing Kafka with `lib/events.ts` is deliberate. PiazzaViva needs decoupled side effects (when an event is published → enrich, notify, recommend), not high-throughput streaming. Subscribers are functions; the bus is a `Map<string, Set<Handler>>`. Tests can subscribe to assert behavior.

### Background work via cron, not workers

`/api/cron` is hit hourly by Vercel cron. It drains `lib/jobs.ts` (a database-backed queue), runs scrapers, dispatches digests, and refreshes recommendations. One scheduled function instead of a long-running worker fleet.

## When to break each pattern

- If a feature needs **sub-second background work**, use the in-process event bus.
- If it needs **minute-scale background work**, enqueue in `lib/jobs.ts`.
- If it needs **hour-scale or recurring**, add to `/api/cron`.
- If you need **streaming responses**, use SSE (see `/api/events/[id]/live`).
- If you need a **separate service**, you probably don't — talk to the maintainers first.

## Next: [data model →](./data-model.md)
