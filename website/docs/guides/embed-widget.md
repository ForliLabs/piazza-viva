---
id: embed-widget
title: Embed the widget
description: Drop PiazzaViva events onto any website with a single iframe.
---

# Embed the widget

PiazzaViva offers a fully-themed iframe widget so you can put live event listings on any website — your venue's homepage, a tourism portal, a city council page — with zero code beyond a snippet.

## The 30-second version

```html
<iframe
  src="https://piazzaviva.it/api/embed?city=Forlì&limit=5&theme=light"
  width="100%"
  height="480"
  style="border:none;border-radius:12px"
  title="Eventi a Forlì"
  loading="lazy"
></iframe>
```

That's it. The widget renders the next 5 events in Forlì.

## Configuration

All options pass via URL query string:

| Parameter | Type | Default | Description |
|---|---|---|---|
| `city` | string | — | Filter by city name (URL-encoded) |
| `category` | string | — | Filter by category slug |
| `organizer` | string (id) | — | Pin to a specific organizer's events |
| `venue` | string (id) | — | Pin to a specific venue |
| `limit` | int 1–20 | `5` | How many events to show |
| `theme` | `light` \| `dark` \| `auto` | `auto` | Color scheme |
| `accent` | hex (no `#`) | `7c3aed` | Accent color |
| `locale` | `it` \| `en` | `it` | UI language |

### Examples

**Dark theme, only nightlife in Forlì:**

```html
<iframe
  src="https://piazzaviva.it/api/embed?city=Forlì&category=musica&theme=dark&accent=ff4d8d"
  width="100%" height="520" style="border:0;border-radius:16px"
></iframe>
```

**Single organizer's upcoming events:**

```html
<iframe
  src="https://piazzaviva.it/api/embed?organizer=org_abc123&limit=10&locale=it"
  width="100%" height="700" style="border:0"
></iframe>
```

## Visual builder

Go to [`/embed`](https://piazzaviva.it/embed) for a no-code builder. Pick filters, theme, and accent color; copy the generated iframe code.

## Click behavior

By default, clicking an event opens the PiazzaViva event page in a new tab. To deep-link to your own site (e.g. you wrap each event with your own UX), pass `&clickThrough=https://yourdomain.com/events/{eventId}`. PiazzaViva substitutes `{eventId}` at click time.

## Hosting requirements

- The widget loads **no third-party trackers**.
- It works on any origin (no CORS configuration needed on your side).
- Total payload is ~14 KB gzipped (HTML + inline CSS + lazy image loading).
- Images load from the PiazzaViva CDN.

## Caching

The widget HTML is cached at the edge for **5 minutes**. Event detail pages have their own caching layer. Expect changes (publish, cancel) to appear within 5 minutes.

## Custom integration

If the iframe widget doesn't fit, build your own UI on top of the [public REST API](../api/overview.md). The widget is a thin server-rendered view of the same endpoints — anything it does, your code can do.
