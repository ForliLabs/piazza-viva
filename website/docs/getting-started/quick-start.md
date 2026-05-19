---
id: quick-start
title: Quick start
description: Create, publish, and sell tickets to your first event in five minutes.
---

# Quick start

By the end of this page, you will have:

1. ✅ A running PiazzaViva instance with seed data
2. ✅ Your first published event
3. ✅ A free ticket reserved against it
4. ✅ A QR code that scans at the door

Total time: **~5 minutes**.

## 1. Run the app

Follow [Installation](./installation.md) if you haven't already. Then:

```bash
npm run dev
```

## 2. Create an organizer account

1. Open [http://localhost:3000/auth/register](http://localhost:3000/auth/register).
2. Sign up with any email — for example `you@example.com`.
3. From the dropdown menu, go to **Dashboard**.

Newly-registered users get the `user` role. To unlock the organizer dashboard immediately, promote yourself with a one-liner against the local DB:

```bash
npx tsx -e "import {prisma} from './src/lib/db'; await prisma.user.updateMany({where:{email:'you@example.com'},data:{role:'organizer'}}); console.log('ok')"
```

Refresh the dashboard — you now have the organizer view.

## 3. Publish an event

From `/dashboard/events/new`, fill in:

| Field | Value |
|---|---|
| Title | `Demo: Open mic night` |
| Category | `musica` |
| City | `Forlì` |
| Venue | `Piazza Saffi` |
| Starts at | tomorrow, 21:00 |
| Capacity | `50` |
| Price | `0` (free) |

Click **Pubblica**. The event appears in the public feed at [http://localhost:3000/events](http://localhost:3000/events).

## 4. Reserve a ticket

1. Open your event detail page from the feed.
2. Click **Prenota** (free events skip Stripe Checkout).
3. You'll be redirected to `/tickets`, with a QR code.

That QR code resolves to a ticket ID. The same endpoint that mints it also powers door check-in.

## 5. Check the API

Tickets, events, and venues are all reachable through the public API. Mint an API key:

```bash
echo "API_KEYS=dev-key-123" >> .env
```

Restart the dev server, then:

```bash
curl -H "X-API-Key: dev-key-123" \
  "http://localhost:3000/api/public/events?city=Forl%C3%AC&limit=3"
```

You should see your event in the JSON response.

## What you just learned

| Concept | Where it lives |
|---|---|
| Sign-in flow | `src/app/auth/`, `src/lib/auth.ts` |
| Event creation | `src/app/dashboard/events/`, `src/app/api/events/` |
| Free ticketing | `src/lib/tickets.ts` |
| Public API | `src/app/api/public/`, gated by `API_KEYS` env |

## Next steps

- [Configure the environment](./environment-variables.md) for Stripe, OpenAI, and email.
- [Run a real ticketed event](../guides/run-an-event.md) with paid tickets and Stripe Connect.
- [Explore the architecture](../concepts/architecture.md) before you start hacking.
