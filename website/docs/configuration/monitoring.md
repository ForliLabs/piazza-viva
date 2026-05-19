---
id: monitoring
title: Monitoring & observability
description: Logs, metrics, alerts, and how to debug a production incident.
---

# Monitoring & observability

PiazzaViva is built with observability as a first-class concern. Two modules carry the load:

- `src/lib/observability.ts` — structured logging, request IDs, metric counters.
- `src/lib/monitoring.ts` — alert dispatch (Slack, Sentry), uptime checks, health reporting.

## Structured logging

Every log line is a single JSON object:

```json
{
  "level": "info",
  "ts": "2025-07-15T19:03:11.000Z",
  "requestId": "req_abc",
  "userId": "u_123",
  "route": "POST /api/checkout",
  "msg": "Checkout session created",
  "durationMs": 142
}
```

Log it with the singleton:

```ts
import {logger} from '@/lib/observability';

logger.info({event: 'ticket.minted', ticketId, userId}, 'Ticket minted');
logger.error({err}, 'Checkout failed');
```

Vercel ingests stdout/stderr — pipe to a log drain (Datadog, Logtail, Better Stack) for retention longer than the 1-hour Vercel default.

## Request IDs

`middleware.ts` assigns each request an `X-Request-Id`. The header is:

- Echoed back in the response.
- Available to all server code via `headers().get('x-request-id')`.
- Included automatically in every `logger.*` call.

When an error reaches a user, surface the request ID. Support can find the trace in seconds.

## Metrics

`lib/observability.ts` exposes a tiny in-memory counter API:

```ts
import {metrics} from '@/lib/observability';

metrics.increment('checkout.created', {tier: organizer.verificationTier});
metrics.timing('search.duration_ms', durationMs);
```

A cron job flushes counters to your metrics backend (StatsD, Datadog) every minute. Without a backend configured, metrics still emit as JSON log lines.

## Alerts

`lib/monitoring.ts` exposes:

```ts
import {alert} from '@/lib/monitoring';

await alert.warn('Stripe webhook signature invalid', {requestId, header});
await alert.error('Database connection failed', {err});
```

Routing:

| Severity | Slack | Sentry |
|---|---|---|
| `info` | — | — |
| `warn` | ✅ | breadcrumb |
| `error` | ✅ | issue |
| `critical` | ✅ + @here | issue + alert |

Configure `SLACK_ALERT_WEBHOOK` and `SENTRY_DSN` to enable each. Without them, alerts log to stderr at `error` level.

## Health endpoint

`GET /api/health`:

```json
{
  "status": "ok",
  "version": "0.1.0",
  "uptime": 12345,
  "checks": {
    "db": "up",
    "stripe": "ok",
    "openai": "skipped"
  }
}
```

Use this for uptime monitoring (UptimeRobot, BetterStack, etc.). A 200 status guarantees the app can serve traffic and reach its database.

## Common debugging recipes

### "I got an error in the UI"

1. Note the request ID shown in the error toast.
2. Search logs: `requestId:"req_abc"` → full trace.
3. Repro locally if needed with the same payload.

### "Stripe webhook failures"

1. In Stripe Dashboard → Webhooks → your endpoint → recent deliveries.
2. Replay the failed delivery — Stripe sends the same event again, idempotency table dedups.
3. Watch logs for `webhook.stripe` and the new request ID.

### "Slow API"

1. Filter logs by `route:"/api/public/events"` and look at `durationMs`.
2. Anything > 500 ms is suspect.
3. Check Turso dashboard for slow queries.
4. The most common cause is a missing index on a new column — add it in the next migration.
