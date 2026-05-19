---
id: deployment
title: Deployment
description: Ship PiazzaViva to production on Vercel + Turso in a single afternoon.
---

# Deployment

PiazzaViva's production target is **Vercel** (CDG1 — Paris region, lowest Italian latency) backed by **Turso** for the database. The setup takes about 30 minutes end-to-end.

## Step 1 — Create the Turso database

```bash
# Install the Turso CLI (one-time)
curl -sSfL https://get.tur.so/install.sh | bash

# Authenticate
turso auth signup   # or: turso auth login

# Create the database in Paris
turso db create piazzaviva --location cdg

# Get connection details
turso db show piazzaviva --url
turso db tokens create piazzaviva
```

Save both values — you'll paste them into Vercel.

## Step 2 — Push the schema

```bash
TURSO_DATABASE_URL="libsql://piazzaviva-xxx.turso.io" \
TURSO_AUTH_TOKEN="eyJ..." \
npx prisma db push
```

This runs once against your production database. From here on, schema changes go through `prisma migrate` (see [Database](./database.md)).

## Step 3 — Wire Vercel

1. Import the GitHub repo at [vercel.com/new](https://vercel.com/new).
2. **Framework preset:** Next.js (autodetected).
3. **Build command:** `npx prisma generate && next build`
4. **Region:** `cdg1` (Paris). This is also pre-set in the committed `vercel.json`.
5. Add environment variables — at minimum:

```env
TURSO_DATABASE_URL="libsql://..."
TURSO_AUTH_TOKEN="..."
NEXT_PUBLIC_BASE_URL="https://piazzaviva.it"
CSRF_SECRET="<32-char random>"
ADMIN_API_KEY="<long random>"
API_KEYS="..."
CRON_SECRET="<long random>"
```

Optional integrations (Stripe, OpenAI, Resend, Sentry) — see [environment variables](../getting-started/environment-variables.md).

6. Click **Deploy**. First build takes ~3 minutes.

## Step 4 — DNS and Stripe webhook

- Point your domain (e.g. `piazzaviva.it`) at the Vercel deployment.
- In the Stripe Dashboard, set the webhook endpoint to `https://yourdomain/api/webhooks/stripe` and paste its signing secret into Vercel as `STRIPE_WEBHOOK_SECRET`.

## Cron jobs

`vercel.json` ships pre-configured:

```json
{
  "crons": [
    { "path": "/api/cron", "schedule": "0 * * * *" }
  ]
}
```

This runs hourly. The handler:

1. Runs all enabled scrapers.
2. Dispatches notifications scheduled for this hour (reminders, digests).
3. Drains the job queue (`lib/jobs.ts`).
4. Refreshes recommendation indices.

Vercel enforces a 10-second timeout on hobby plans. For larger deployments, upgrade to Pro for 5-minute timeouts.

## Smoke test

After deploy, verify in this order:

```bash
# Health endpoint
curl https://yourdomain/api/health
# → {"status":"ok","db":"up","cache":"up"}

# Public API
curl -H "X-API-Key: $PV_KEY" "https://yourdomain/api/public/events?limit=1"

# Sign up + create a draft event through the UI
```

If any step fails, see [troubleshooting](../troubleshooting/common-issues.md).

## Custom domains

PiazzaViva supports both apex (`piazzaviva.it`) and city subdomains (`forli.piazzaviva.it`). Configure each as a domain in Vercel and let the middleware set the city scope from the host header — see [multi-city](../guides/multi-city.md).

## Rollback

```bash
vercel rollback   # interactive
```

Database migrations should always be **backward-compatible for one release**. If you absolutely must roll forward through a destructive migration, take a `turso db dump` snapshot first:

```bash
turso db shell piazzaviva ".dump" > backup-$(date +%F).sql
```
