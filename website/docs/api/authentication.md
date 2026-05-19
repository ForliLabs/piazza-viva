---
id: authentication
title: Authentication
description: API keys, session cookies, and admin authentication.
---

# Authentication

PiazzaViva uses three authentication mechanisms, each suited to a different audience.

## API key (Public API)

Every request to `/api/public/*` must include:

```http
X-API-Key: your_key_here
```

### Getting a key

Email `partners@piazzaviva.it` with:

- Your name / organization
- Intended use case
- Expected volume

For self-hosted instances, add keys to `.env`:

```env
API_KEYS="partner-a,partner-b,partner-c"
```

Keys are validated against this comma-separated list. There is no hash storage — treat the env var as a secret.

### Example

```bash
curl -H "X-API-Key: dev-key-123" \
  https://piazzaviva.it/api/public/events
```

Missing or invalid keys yield:

```json
{ "error": "Unauthorized", "code": "INVALID_API_KEY" }
```

…with HTTP **401**.

## Session cookie (internal)

The PiazzaViva web app authenticates with a session cookie issued by `/api/auth/login`:

```http
Cookie: pv_session=<opaque>; HttpOnly; SameSite=Lax; Secure
```

Sessions:

- Live 30 days, sliding on each request.
- Store in the `Session` table — server-side revocable.
- Are not JWTs. There is no client-side token to leak.

Internal routes also require `X-CSRF-Token` on state-changing methods (`POST`, `PATCH`, `DELETE`). See [Security](../concepts/security.md).

## Admin API key

`/api/admin/*` endpoints check:

```http
X-API-Key: $ADMIN_API_KEY
```

`ADMIN_API_KEY` is a single env-var secret. Rotate it by changing the env and redeploying.

## Webhook signatures

`/api/webhooks/stripe` verifies the `Stripe-Signature` header using `STRIPE_WEBHOOK_SECRET` and `stripe.webhooks.constructEvent`. Other webhooks (future integrations) use the same pattern: shared-secret HMAC over the raw body.

## Decision table

| Calling from | Use |
|---|---|
| Third-party server | API key |
| Mobile app you control | API key |
| The PiazzaViva web UI | Session cookie (automatic) |
| Internal ops script | Admin API key |
| Stripe / providers | Signed webhooks |
