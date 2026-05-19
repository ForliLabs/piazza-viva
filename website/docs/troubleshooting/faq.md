---
id: faq
title: FAQ
description: Frequently asked questions about PiazzaViva.
---

# FAQ

### Is PiazzaViva open source?

The source code is publicly available on GitHub. The repository does not yet have a formal OSI-approved license — we're finalizing the choice. Until a license file lands, treat the code as "source available, no redistribution" and reach out before forking commercially.

### What's the relationship to Forlì?

PiazzaViva launched in Forlì because the city met all our criteria: rich event scene, broken municipal digital, captive student audience, and small enough to be comprehensive. Forlì is the launch city, not the only one. The platform is built city-aware from day one — see [multi-city](../guides/multi-city.md).

### Why Italian-first?

PiazzaViva targets Italian mid-sized cities where Facebook Events is the default. UI is Italian-first; descriptions auto-translate to English. Code, comments, and these docs are in English.

### Do I need OpenAI to run PiazzaViva?

No. AI is an accelerator, not a dependency. Every AI-powered feature has a deterministic fallback. See [AI enrichment](../guides/ai-enrichment.md).

### Do I need Stripe to run PiazzaViva?

Only for paid tickets. Free events work without any Stripe configuration.

### Why Turso instead of Postgres?

Three reasons:

1. **Cost** — Turso's free tier covers a launch-city deployment.
2. **Latency** — read replicas at the edge, beating any Postgres host on Italian latency.
3. **Continuity** — the local dev experience (SQLite) is identical to production (LibSQL), via the same Prisma client.

For a deployment beyond a few hundred thousand events, evaluate Postgres on Neon or Supabase. The Prisma schema ports without changes.

### Can I self-host?

Yes. Any Node 20+ host that can serve a Next.js app works (Fly, Railway, Render, Coolify, your own server). Use any LibSQL-compatible database or swap the adapter for Postgres in `prisma/schema.prisma`.

### How do I add a new city?

Add an entry to `src/lib/cities.ts`. That's it. See [multi-city](../guides/multi-city.md) for the full guide.

### How do I add a new event category?

Categories are slugs persisted on `Event.category`. To add one:

1. Add the slug + metadata to `src/lib/category-images.ts` (icon, color).
2. Add translations to `src/lib/i18n/it.ts` and `src/lib/i18n/en.ts`.
3. Add it to the dropdown options in `src/app/dashboard/events/new/page.tsx`.

The classifier in `lib/ai.ts` picks up new categories automatically from the metadata list.

### What's the commission?

5% by default. Verified municipal partners pay 3%; featured partners negotiate to 2%. See [Stripe Connect](../guides/stripe-connect.md).

### Are there mobile apps?

Not yet — PiazzaViva is a PWA. You can install it from any modern browser ("Add to Home Screen") and get push notifications, offline support, and a near-native feel. A React Native client is on the roadmap.

### How does the comparison with Eventbrite / Facebook Events / Dice work?

See the [comparison page](../community/comparison.md).

### Is the API stable?

The **public API** (`/api/public/*`) follows semver and breaking changes will be documented in the [changelog](../community/changelog.md). Internal routes are *not* stable — they exist to serve the PiazzaViva UI.

### How do I report a security issue?

**Do not open a public issue.** Email `security@piazzaviva.it` or use GitHub's private vulnerability reporting on the repo.
