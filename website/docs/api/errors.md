---
id: errors
title: Error reference
description: Every error code PiazzaViva returns, with what to do about it.
---

# Error reference

All API errors share a single JSON shape:

```json
{ "error": "human-readable message", "code": "MACHINE_CODE" }
```

`error` is for humans; `code` is the stable identifier you should branch on in code.

## Status code mapping

| HTTP | Used for |
|---|---|
| `400` | Validation / business-rule failure |
| `401` | Missing or invalid authentication |
| `403` | Authenticated but not authorized |
| `404` | Resource doesn't exist or isn't visible to the caller |
| `409` | State conflict (idempotency, dup creation, already-done action) |
| `422` | Well-formed but semantically invalid |
| `429` | Rate limited |
| `500` | Bug. Please report. |
| `503` | Dependency outage (Stripe/OpenAI/Resend down) |

## Error codes

### Authentication

| Code | HTTP | Remedy |
|---|---|---|
| `MISSING_API_KEY` | 401 | Add `X-API-Key` header |
| `INVALID_API_KEY` | 401 | Verify the key matches `API_KEYS` |
| `UNAUTHENTICATED` | 401 | Log in and retry |
| `CSRF_INVALID` | 403 | Fetch a fresh CSRF token |
| `FORBIDDEN` | 403 | You don't have the role for this action |

### Validation

| Code | HTTP | Remedy |
|---|---|---|
| `VALIDATION_FAILED` | 400 | See `details[]` for per-field errors |
| `INVALID_DATE` | 400 | Use ISO-8601 |
| `INVALID_CATEGORY` | 400 | Use one of the documented slugs |
| `INVALID_CITY` | 400 | Use a slug from `/api/public/cities` |

### Events

| Code | HTTP | Remedy |
|---|---|---|
| `EVENT_NOT_FOUND` | 404 | Event ID does not exist or is unpublished |
| `EVENT_PAST` | 400 | Event already happened |
| `EVENT_FULL` | 400 | Join the waitlist |
| `EVENT_NOT_PUBLISHED` | 400 | Publish before selling tickets |

### Tickets

| Code | HTTP | Remedy |
|---|---|---|
| `ALREADY_CHECKED_IN` | 409 | Idempotent — already done |
| `TICKET_REFUNDED` | 400 | Ticket is no longer valid |
| `TICKET_CANCELLED` | 400 | Buyer cancelled before pay |
| `REFUND_WINDOW_CLOSED` | 400 | Less than 24h before start; contact organizer |
| `STRIPE_DECLINED` | 400 | Card declined — try another |

### Stripe / Connect

| Code | HTTP | Remedy |
|---|---|---|
| `STRIPE_NOT_ONBOARDED` | 400 | Organizer must complete Stripe onboarding |
| `STRIPE_CAPABILITIES_PENDING` | 400 | Stripe still verifying organizer |
| `WEBHOOK_SIGNATURE_INVALID` | 400 | Set `STRIPE_WEBHOOK_SECRET` correctly |

### Rate / availability

| Code | HTTP | Remedy |
|---|---|---|
| `RATE_LIMITED` | 429 | Honor `Retry-After` |
| `DEPENDENCY_UNAVAILABLE` | 503 | Retry with backoff |
| `INTERNAL_ERROR` | 500 | [Report it](https://github.com/ForliLabs/piazza-viva/issues) |

## Reporting

When opening an issue, include:

- `X-Request-Id` from the response headers (we use it to find your trace).
- The full JSON body of the error response.
- The exact request (method, path, headers, body) with secrets redacted.
