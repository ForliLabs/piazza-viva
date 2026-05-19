---
id: security
title: Security model
description: How PiazzaViva handles authentication, authorization, rate limiting, and abuse.
---

# Security model

PiazzaViva ships with a defense-in-depth posture appropriate for a marketplace handling payments and PII. This page summarizes the moving parts.

## Authentication

| Mechanism | Where | Used for |
|---|---|---|
| **Session cookie** (`pv_session`, httpOnly, SameSite=Lax) | `lib/auth.ts` | Browser users |
| **API key** (`X-API-Key` header) | middleware + `lib/auth.ts` | Public API, cron |
| **Admin API key** (separate env var) | `/api/admin/*` | Platform admin |
| **Stripe webhook signature** | `/api/webhooks/stripe` | Payment events |

Passwords are hashed with **PBKDF2** (100,000 iterations, SHA-256, per-user salt). Sessions live in the `Session` table with a server-set expiry — there is no JWT.

## Authorization

Role checks happen in route handlers via `requireRole(req, 'organizer')`. The role hierarchy is `user < organizer < admin`. Beyond roles, `verificationTier` gates trust-sensitive operations (e.g. listing without manual review).

## Rate limiting

A sliding-window limiter in `lib/security.ts` keys on:

- IP for anonymous traffic
- Session ID for authenticated users
- API key for `/api/public/*`

Tiers:

| Tier | Limit |
|---|---|
| Anonymous | 60 req/min |
| Authenticated | 300 req/min |
| Public API key | 1000 req/hour |
| Cron | unlimited (gated by `CRON_SECRET`) |

Storage is in-memory per process. Across regions/lambdas, limits are looser than a single shared store — acceptable for the threat model.

## Brute-force protection

Login failures count toward an exponential lockout per email:

```
1 fail → no delay
2 fails → 1 s delay
3 fails → 5 s delay
4 fails → 30 s delay
5 fails → 300 s lockout
```

The lockout window resets on a successful login or after 1 hour.

## CSRF

State-changing routes require an `X-CSRF-Token` header matching an HMAC-signed token issued at session start. `lib/security.ts` provides `verifyCsrf(req)`. CSRF is **not** enforced on `/api/public/*` (which requires an API key) or `/api/webhooks/stripe` (verified by signature).

## Input validation & sanitization

`lib/validation.ts` is a zero-dependency parser that enforces shapes and ranges. `lib/security.ts` sanitizes user-supplied HTML (event descriptions, comments) against an allow-list before persisting.

## Content Security Policy

`middleware.ts` sets a strict CSP:

```text
default-src 'self';
img-src 'self' https://*.tile.openstreetmap.org https://res.cloudinary.com data:;
script-src 'self' 'unsafe-inline' https://js.stripe.com;
frame-src https://js.stripe.com https://checkout.stripe.com;
connect-src 'self' https://api.openai.com https://api.stripe.com;
```

The embed widget loads from a separate route with relaxed `X-Frame-Options` so third-party sites can iframe it.

## PII handling

- User passwords are never logged.
- Tickets in logs are referenced by ID, never by QR payload.
- Stripe webhooks redact card details automatically; PiazzaViva never sees a PAN.

## Abuse handling

User-generated content (events, comments, photos) is moderated through a soft auto-escalation:

- **3+ user reports** → auto-hide pending review.
- **Featured-partner content** → bypass auto-hide.
- **Repeat offenders** → organizer suspension via `/api/admin/users`.

## Webhooks

Stripe is verified via `stripe.webhooks.constructEvent`. Any other inbound webhook (future integrations) must include a shared-secret header and be validated through `lib/security.ts` `verifySignature`.

## Reporting vulnerabilities

If you find a security issue, **do not open a public issue**. Email `security@piazzaviva.it` or use GitHub's private vulnerability reporting on the repo. We aim to respond within 48 hours.
