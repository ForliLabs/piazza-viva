---
id: stripe-connect
title: Stripe Connect
description: Configure Stripe Connect Express for organizer onboarding and payouts.
---

# Stripe Connect

PiazzaViva uses **Stripe Connect Express** so organizers can accept payments under their own Stripe account, with PiazzaViva taking a per-transaction commission.

## One-time Stripe setup

1. Sign in at [stripe.com](https://stripe.com).
2. In the dashboard, go to **Connect → Settings**.
3. Choose **Express** as the account type.
4. Set:
   - **Branding** — your logo and primary color (used on Stripe-hosted onboarding).
   - **Statement descriptor** — e.g. `PIAZZAVIVA`.
5. Copy:
   - **Client ID** (`ca_...`) → `STRIPE_CONNECT_CLIENT_ID`
   - **Secret key** (`sk_live_...` or `sk_test_...`) → `STRIPE_SECRET_KEY`
6. In **Developers → Webhooks**, add:
   - Endpoint URL: `https://piazzaviva.it/api/webhooks/stripe`
   - Events:
     - `checkout.session.completed`
     - `checkout.session.expired`
     - `payment_intent.payment_failed`
     - `charge.refunded`
     - `account.updated`
     - `payout.paid`
     - `payout.failed`
   - Copy the **Signing secret** → `STRIPE_WEBHOOK_SECRET`

## Organizer onboarding

```mermaid
sequenceDiagram
    O->>App: click "Collega Stripe"
    App->>Stripe: accounts.create({type:'express'})
    Stripe-->>App: account_id
    App->>Prisma: User.stripeAccountId = id
    App->>Stripe: accountLinks.create({account, refresh_url, return_url})
    Stripe-->>O: hosted onboarding URL
    O->>Stripe: identity, bank, ToS
    Stripe->>App: webhook account.updated
    App->>Prisma: User.stripeOnboarded = true
```

The route handler lives at `/api/connect/onboard`. The hosted Stripe onboarding handles all KYC — PiazzaViva never touches sensitive identity data.

## Checkout flow

When a buyer clicks **Acquista**, `/api/checkout` builds a Checkout session:

```ts
const session = await stripe.checkout.sessions.create({
  mode: 'payment',
  line_items: [{
    price_data: {
      currency: 'eur',
      unit_amount: event.priceCents,
      product_data: {name: event.title},
    },
    quantity,
  }],
  payment_intent_data: {
    application_fee_amount: commissionCents,
    transfer_data: {destination: organizer.stripeAccountId},
  },
  success_url: `${baseUrl}/tickets?session_id={CHECKOUT_SESSION_ID}`,
  cancel_url: `${baseUrl}/events/${event.id}`,
});
```

Commission is computed by `lib/stripe-connect.ts` based on the organizer's tier or custom rate.

## Refunds with Connect

Refunds reverse both the customer charge **and** the transfer to the connected account:

```ts
await stripe.refunds.create({
  payment_intent: ticket.stripePaymentIntentId,
  reverse_transfer: true,
  refund_application_fee: true,
});
```

`reverse_transfer: true` pulls money back from the organizer's balance. If the balance is insufficient, the refund queues until the balance is positive.

## Payouts

Stripe Connect Express pays out on its standard schedule (next business day in Italy). PiazzaViva mirrors payouts in the `Payout` table via the `payout.paid` webhook. The `/dashboard/payouts` page reads from this table — no live Stripe API call needed.

## Testing

Stripe test mode supports the full Connect flow:

- Use [test bank accounts](https://stripe.com/docs/connect/testing#test-account-numbers) during onboarding.
- Use [test cards](https://stripe.com/docs/testing) for purchases.
- Forward webhooks with the Stripe CLI:

```bash
stripe listen --forward-to http://localhost:3000/api/webhooks/stripe
```

The CLI prints a `whsec_...` to set as `STRIPE_WEBHOOK_SECRET` for local testing.

## Going live

1. Replace test keys with live keys in `.env`.
2. Update the webhook endpoint in the Stripe Dashboard to your production URL.
3. Verify a small test purchase end-to-end before announcing.
