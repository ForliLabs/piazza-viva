---
id: run-an-event
title: Run a real event
description: Publish a paid, ticketed event end-to-end with Stripe Connect and door check-in.
---

# Run a real event

This guide walks an organizer through the full path: from creating an account, to verifying it, to selling paid tickets, to scanning attendees at the door.

## Prerequisites

- PiazzaViva running locally or in production.
- A Stripe account (test mode is fine).
- `STRIPE_SECRET_KEY` and `STRIPE_CONNECT_CLIENT_ID` set — see [environment variables](../getting-started/environment-variables.md).

## 1. Become an organizer

Register at `/auth/register`, then request the organizer role. The `role` field on `User` defaults to `user`; promotion happens through:

- The **organizer onboarding flow** at `/organizers/onboarding`, or
- An admin invite via `/api/admin/users`.

## 2. Connect Stripe

Inside the dashboard, click **Collega Stripe**. PiazzaViva redirects you to Stripe Connect Express onboarding. After completion, your `User.stripeAccountId` is populated and `stripeOnboarded` flips to `true`.

```mermaid
sequenceDiagram
    O->>D: click Collega Stripe
    D->>S: create Connect onboarding link
    S-->>O: hosted onboarding
    O->>S: identity + bank details
    S->>D: redirect with account ID
    D->>U: persist stripeAccountId
```

:::tip Verification tiers and commission
Verified organizers pay **5%** commission. Municipal partners pay **3%**. Featured partners negotiate down to **2%**. Tiers are set by an admin on the `OrganizerVerification` record.
:::

## 3. Create the event

`/dashboard/events/new` exposes:

| Field | Notes |
|---|---|
| Title | Plain text, 200 chars max |
| Category | One of: musica, cultura, sport, food, università, civico, famiglia, sostenibilità, libri |
| Description | Markdown; AI will enhance it if `OPENAI_API_KEY` is set |
| Venue | Search the venue graph or type a new address |
| Start / end | ISO timestamps; events without `endDate` archive 6 hours after `startDate` |
| Capacity | Optional; enables waitlist when full |
| Price | EUR cents; `0` = free |
| Visibility | `draft` until you click **Pubblica** |

## 4. Publish

Clicking **Pubblica** transitions the event to `published`, which publishes `event.published` on the bus. Within seconds:

- The event indexes for search.
- Followers of your organizer profile get a notification.
- The AI module enhances tags and translates the description to EN.
- The OG image route generates a social card.

## 5. Sell tickets

Buyers land on `/events/[id]` and click **Acquista**. The flow:

1. `/api/checkout` creates a Stripe Checkout session with `application_fee_amount` set to PiazzaViva's commission.
2. Stripe hosts payment.
3. On success, the Stripe webhook `checkout.session.completed` triggers `lib/tickets.mintTicket()`.
4. The buyer receives the ticket by email and sees it in `/tickets`.

## 6. Check in attendees

On the night of the event:

1. Open `/dashboard/events/[id]/checkin` on a phone (Chrome or Safari).
2. Grant camera access.
3. Point at each attendee's QR code.

The page:

- Validates the QR signature **offline** using a public key embedded at load time.
- Marks `Ticket.checkedInAt` over the network.
- Queues check-ins locally if offline; replays when reconnected.

A green tick confirms entry. A red cross means the ticket is refunded, cancelled, or already used.

## 7. Get paid

After the event ends:

- The Stripe Connect account holds the net amount (gross − commission − Stripe fees).
- Stripe pays out on its standard schedule (next day for IT bank accounts on Connect Express).
- The `Payout` table mirrors Stripe payouts for your dashboard's "incassi" view.

## 8. Read the analytics

`/dashboard/events/[id]/analytics` shows:

| Metric | Source |
|---|---|
| Impressions | `EventView` |
| Detail-page views | `EventView` (filtered) |
| Add-to-cart | `Analytics` funnel |
| Tickets sold | `Ticket.status = paid` |
| Check-ins | `Ticket.checkedInAt` |
| Channel attribution | UTM params captured by `lib/analytics.ts` |

## Common follow-ups

- [Embed your event on your own site](./embed-widget.md)
- [Switch on AI enrichment](./ai-enrichment.md)
- [Configure notifications](./notifications.md)
