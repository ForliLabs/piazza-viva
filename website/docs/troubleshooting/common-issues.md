---
id: common-issues
title: Common issues
description: Solutions to the issues you're most likely to hit.
---

# Common issues

The issues that actually show up most often — and how to fix them.

## "Prisma client not generated"

```
Error: @prisma/client did not initialize yet.
```

You skipped `prisma generate`. Run:

```bash
npx prisma generate
```

If you upgraded Prisma, also delete `src/generated/prisma` and regenerate.

## "Database file not found"

```
Error: P1003: Database `prisma/dev.db` does not exist.
```

Bootstrap the database:

```bash
npx prisma db push
npx tsx prisma/seed.ts
```

## "Module not found: better-sqlite3" on Vercel

Vercel cannot build native SQLite. This is expected — production uses Turso. Make sure your production env has both:

```env
TURSO_DATABASE_URL="libsql://..."
TURSO_AUTH_TOKEN="..."
```

The Prisma client picks up the LibSQL adapter when these are set.

## "Stripe webhook signature invalid"

Three usual causes:

1. `STRIPE_WEBHOOK_SECRET` doesn't match the secret shown in Stripe Dashboard for **this specific endpoint** (test vs live mode).
2. A proxy is mutating the request body. The webhook route uses raw body — never wrap it in middleware that re-parses JSON.
3. Locally, you forgot to use the Stripe CLI's `whsec_...` instead of the dashboard one.

## "Rate limit hit during scraper run"

The scrapers are throttled to 2 seconds between same-host calls. If you still hit 429s, the source has tightened its limits — increase the delay in `src/lib/scrapers/index.ts`:

```ts
const REQUEST_DELAY_MS = 5000;   // was 2000
```

## "OpenAI calls are failing silently"

Check logs for `AI classification failed, falling back`. PiazzaViva never crashes on OpenAI errors — it logs and uses the heuristic. If you need AI working:

- Verify `OPENAI_API_KEY` is set in the right environment.
- Check your OpenAI quota and rate limits.
- Try the model override: `OPENAI_MODEL=gpt-4o-mini` is the cheapest reliable choice.

## "Tickets don't show up after payment"

The Stripe webhook is the only path that mints paid tickets. If it's failing:

1. Check Stripe Dashboard → Webhooks → recent deliveries for failures.
2. Verify `STRIPE_WEBHOOK_SECRET` is set.
3. Inspect logs for `route:"/api/webhooks/stripe"` and look at the response status.

If the webhook succeeds but the user can't see the ticket, check that `Ticket.userId` matches their session.

## "QR scan says 'Invalid ticket' for a real ticket"

The QR is signed. If validation fails:

- The signing key changed (env var rotated). Existing tickets need regeneration.
- The ticket was refunded — the QR is intentionally invalidated.
- The check-in device's clock is wrong by more than a few minutes.

## "Map shows blank tiles"

OpenStreetMap rate-limits abusive clients. PiazzaViva uses a Cloudflare-cached tile proxy in production. Locally, occasional blank tiles are normal — refresh.

## "Tests pass locally but fail in CI"

Three usual reasons:

1. CI uses Node 20; verify locally with `node -v`.
2. CI runs `npx prisma generate` before tests — make sure your local generated client matches the committed schema.
3. Timezone-dependent tests: CI runs UTC. Always use ISO timestamps in test data.

## Something else?

Search [existing issues](https://github.com/ForliLabs/piazza-viva/issues) first. If nothing matches, [open a new one](https://github.com/ForliLabs/piazza-viva/issues/new) with:

- What you did
- What you expected
- What happened
- The `X-Request-Id` if you have it
