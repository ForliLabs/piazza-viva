---
id: introduction
title: Introduction
slug: /introduction
description: PiazzaViva is the hyperlocal events platform for Italian cities — discover, attend, and organize events in one place.
---

# Introduction

**PiazzaViva** is the events platform that small and mid-sized Italian cities have been missing. It aggregates every public event — concerts, exhibitions, university talks, festivals, civic meetings, food fairs — into a single beautiful interface, with built-in ticketing, social discovery, and a public API.

We launched in **Forlì** (population 118,000) because the local digital landscape is broken: the municipal website returns 410 errors, events live in Facebook groups and WhatsApp chats, and even the city council has publicly acknowledged the absence of *"un progetto coerente di produzione di contenuti culturali digitali"*.

PiazzaViva fixes that.

## What you can do

- **Discover** every event in your city on a map, calendar, or feed.
- **Buy tickets** with Stripe Checkout — including PagoPA and Satispay-friendly flows.
- **Organize** your own events with a self-service dashboard, Stripe Connect payouts, and verified-organizer tiers.
- **Embed** PiazzaViva listings on any website with a single `<iframe>` snippet.
- **Integrate** through a documented REST API with API-key authentication.

## How this documentation is organized

This site walks you through PiazzaViva from first install to production deployment.

- **[Getting started](./getting-started/installation.md)** — clone the repo, run the app, and explore the codebase in under five minutes.
- **[Core concepts](./concepts/architecture.md)** — the mental model: how the App Router, lib modules, event bus, and Prisma schema fit together.
- **[Guides](./guides/run-an-event.md)** — step-by-step recipes for the most common tasks.
- **[API reference](./api/overview.md)** — every endpoint, with example requests and responses.
- **[Configuration](./configuration/deployment.md)** — production deployment on Vercel + Turso, monitoring, and database operations.
- **[Troubleshooting](./troubleshooting/common-issues.md)** — solutions to the issues you'll actually hit.

## Pick your path

import Path from '@site/src/components/Path';

<Path
  paths={[
    {
      title: '🏃 I want to run PiazzaViva locally',
      href: '/docs/getting-started/quick-start',
      description: 'Five-minute install with sample data.',
    },
    {
      title: '🎟️ I want to organize an event',
      href: '/docs/guides/run-an-event',
      description: 'Create, publish, and sell tickets to your first event.',
    },
    {
      title: '🔌 I want to integrate via the API',
      href: '/docs/api/overview',
      description: 'Read-only public API with API-key auth.',
    },
    {
      title: '🏗️ I want to understand the architecture',
      href: '/docs/concepts/architecture',
      description: 'How the system is wired together.',
    },
  ]}
/>

## Project status

PiazzaViva is a real product under active development. The codebase contains **70+ features** built across five iterations: discovery, ticketing, AI enrichment, social signals, and venue intelligence. It is production-ready for a launch city but pre-1.0 — APIs may evolve before the stable release.

If something in these docs is wrong, [open an issue](https://github.com/ForliLabs/piazza-viva/issues). We read every one.
