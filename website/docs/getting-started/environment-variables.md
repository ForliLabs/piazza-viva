---
id: environment-variables
title: Environment variables
description: Complete reference for every environment variable PiazzaViva reads.
---

# Environment variables

PiazzaViva reads its configuration from a `.env` file at the project root (or from your hosting provider's environment).

The platform is built to **degrade gracefully**: each integration is optional, and missing keys disable the corresponding feature without crashing.

## Minimum to run locally

```env
DATABASE_URL="file:prisma/dev.db"
```

That's it. Everything else is opt-in.

## Full reference

### Database

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | ✅ dev | Path to SQLite file (e.g. `file:prisma/dev.db`) |
| `TURSO_DATABASE_URL` | ✅ prod | `libsql://...` connection URL |
| `TURSO_AUTH_TOKEN` | ✅ prod | Turso bearer token |

When `TURSO_DATABASE_URL` is present, the Prisma client wraps the LibSQL adapter instead of opening a local file.

### Stripe (payments & marketplace)

| Variable | Description |
|---|---|
| `STRIPE_SECRET_KEY` | Enables Checkout for paid tickets |
| `STRIPE_WEBHOOK_SECRET` | Verifies `/api/webhooks/stripe` signatures |
| `STRIPE_CONNECT_CLIENT_ID` | Enables Connect Express organizer onboarding |

Without these, ticketing is **free-only** and organizer onboarding is hidden.

### AI (OpenAI)

| Variable | Default | Description |
|---|---|---|
| `OPENAI_API_KEY` | — | Enables LLM classification, search, and translation |
| `OPENAI_MODEL` | `gpt-4o-mini` | Model override |

Without a key, AI features fall back to deterministic heuristics.

### Email (Resend)

| Variable | Description |
|---|---|
| `RESEND_API_KEY` | Sends transactional emails |
| `EMAIL_FROM` | From address, e.g. `PiazzaViva <noreply@piazzaviva.it>` |

Without these, emails are logged to stdout instead of sent.

### Public API & admin

| Variable | Description |
|---|---|
| `API_KEYS` | Comma-separated list of valid public API keys |
| `ADMIN_API_KEY` | Secret for `/api/admin/*` endpoints |
| `CRON_SECRET` | Required header for `/api/cron` invocations |

### Security

| Variable | Description |
|---|---|
| `CSRF_SECRET` | 32+ random chars; signs CSRF tokens |

### Monitoring

| Variable | Description |
|---|---|
| `SENTRY_DSN` | Forwards errors to Sentry |
| `SLACK_ALERT_WEBHOOK` | Posts alerts to a Slack channel |

### Application

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_BASE_URL` | Canonical URL for absolute links and OG tags |

## Example: dev `.env`

```env
DATABASE_URL="file:prisma/dev.db"
API_KEYS="dev-key-123"
OPENAI_API_KEY="sk-..."           # optional
STRIPE_SECRET_KEY="sk_test_..."   # optional
```

## Example: production `.env`

```env
TURSO_DATABASE_URL="libsql://piazzaviva-prod.turso.io"
TURSO_AUTH_TOKEN="eyJ..."

NEXT_PUBLIC_BASE_URL="https://piazzaviva.it"
CSRF_SECRET="..."
ADMIN_API_KEY="..."
API_KEYS="partner-a-key,partner-b-key"
CRON_SECRET="..."

STRIPE_SECRET_KEY="sk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
STRIPE_CONNECT_CLIENT_ID="ca_..."

OPENAI_API_KEY="sk-..."
RESEND_API_KEY="re_..."
EMAIL_FROM="PiazzaViva <noreply@piazzaviva.it>"

SENTRY_DSN="https://..."
SLACK_ALERT_WEBHOOK="https://hooks.slack.com/..."
```

:::warning Never commit `.env`
The repo's `.gitignore` excludes it. If you accidentally commit a secret, rotate it — `git rm` is not enough.
:::
