---
id: notifications
title: Notifications
description: How PiazzaViva delivers email, web push, and in-app notifications.
---

# Notifications

PiazzaViva's notification system is a multi-channel orchestrator. A single call to `notifications.send(userId, type, payload)` fans out to email, web push, and the in-app inbox based on the user's preferences.

## Channels

| Channel | Provider | When it fires |
|---|---|---|
| **Email** | Resend | High-importance: ticket purchase, refund, weekly digest |
| **Web push** | Native Push API + FCM (optional) | Time-sensitive: reminders, waitlist claims |
| **In-app** | `Notification` table + WebSocket/SSE | Everything; the inbox of record |

## Notification types

| Type | Default channels | Triggered by |
|---|---|---|
| `ticket.purchased` | email + in-app | Stripe webhook |
| `ticket.refunded` | email + in-app | refund flow |
| `event.reminder` | push + in-app | 2 hours before event |
| `event.cancelled` | email + push + in-app | organizer cancels |
| `waitlist.claim_available` | push + in-app | upstream refund opens a slot |
| `digest.weekly` | email | Sunday 9:00 CET cron |
| `comment.reply` | in-app | someone replies to your comment |
| `follow.new_event` | push + in-app | followed organizer publishes |

## User preferences

Each user has a `NotificationPreference` row per `(type, channel)` combination. Defaults are sensible (no spam), and users can opt out from `/profile/notifications`.

Querying preferences in code:

```ts
import {getPreferences} from '@/lib/notifications';

const prefs = await getPreferences(userId);
if (prefs['event.reminder'].push) {
  /* send web push */
}
```

## Sending

The high-level API:

```ts
import {send} from '@/lib/notifications';

await send(userId, 'ticket.purchased', {
  ticketId,
  eventTitle,
  startDate,
});
```

Internally `send`:

1. Loads the user's preferences.
2. Renders the template per channel (`lib/email.ts` or push payload builder).
3. Dispatches in parallel.
4. Records the result in `Notification`.

## Templates

Email templates live in `src/lib/email/templates/`. They're plain TSX components rendered to HTML with React's `renderToStaticMarkup`. No MJML, no Handlebars.

Push payloads are JSON objects passed to the browser's `Notification` constructor through `lib/notifications.ts` `buildPushPayload`.

## Web push setup

```bash
npx web-push generate-vapid-keys
```

Set:

```env
VAPID_PUBLIC_KEY="..."
VAPID_PRIVATE_KEY="..."
VAPID_SUBJECT="mailto:tech@piazzaviva.it"
```

The client subscribes through the service worker at first interaction. Subscriptions persist in `PushSubscription`.

## Weekly digest

Every Sunday at 09:00 CET, `/api/cron` invokes the digest builder for each opted-in user. It selects the top 6 upcoming events matching the user's `interests` over the next 7 days, renders the email, and dispatches via Resend.

## Reliability

- Email failures retry through `lib/jobs.ts` with exponential backoff (1m → 5m → 30m → 2h, then drop).
- Push failures with `gone` status (subscription expired) unsubscribe automatically.
- In-app delivery is "at most once" — there's no SLA on real-time WebSocket delivery, but the inbox is durable.
