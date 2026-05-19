---
id: rate-limits
title: Rate limits
description: How PiazzaViva limits traffic and how to back off correctly.
---

# Rate limits

Every request to PiazzaViva passes through a sliding-window limiter in `middleware.ts`.

## Limits by audience

| Audience | Limit | Window | Identified by |
|---|---|---|---|
| Anonymous browser | 60 req | 1 minute | IP address |
| Authenticated user | 300 req | 1 minute | Session ID |
| Public API key | 1000 req | 1 hour | `X-API-Key` |
| Admin | unrestricted | — | Admin key |
| Stripe webhook | unrestricted | — | Signature verified |
| Cron (`/api/cron`) | unrestricted | — | `CRON_SECRET` |

## Response headers

Every response includes:

```http
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 987
X-RateLimit-Reset: 1735689600
```

`X-RateLimit-Reset` is a Unix timestamp at which the window rolls over.

## When you exceed the limit

```http
HTTP/1.1 429 Too Many Requests
Retry-After: 42
Content-Type: application/json

{ "error": "Rate limit exceeded", "code": "RATE_LIMITED" }
```

`Retry-After` is in seconds. Honor it.

## Recommended client behavior

```ts
async function fetchWithBackoff(url: string, init: RequestInit, maxRetries = 5) {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const res = await fetch(url, init);
    if (res.status !== 429) return res;
    const retryAfter = Number(res.headers.get('Retry-After') ?? 1);
    await new Promise(r => setTimeout(r, retryAfter * 1000));
  }
  throw new Error('Rate limit retries exhausted');
}
```

## Bulk usage

Need more than 1000 req/hour? Email `partners@piazzaviva.it` with your use case. Verified partners can get up to **10,000 req/hour**. Higher volumes are negotiated.

## Edge cases

- The limiter is **per-process**. Across regions, the effective limit is N × the documented limit. We track aggregate usage server-side and will reach out before throttling further.
- Bursty traffic (e.g. 100 reqs in 1s, then quiet for the rest of the minute) does count against the window — pace your calls.
- The limiter never throttles legitimate Stripe webhooks or cron invocations.
