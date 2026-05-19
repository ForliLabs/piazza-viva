---
id: installation
title: Installation
description: Install PiazzaViva on your machine in under five minutes.
---

# Installation

PiazzaViva runs on **Node.js 20+** and uses SQLite for local development — no Docker, no external services required to start.

## Prerequisites

| Requirement | Version | Notes |
|---|---|---|
| Node.js | 20 or 22 LTS | `node -v` |
| npm | 10+ | Ships with Node 20 |
| Git | any recent | For cloning the repo |

External services (Stripe, OpenAI, Resend, Turso) are **optional** — PiazzaViva degrades gracefully when their environment variables are absent.

## Install in three commands

```bash
git clone https://github.com/ForliLabs/piazza-viva.git
cd piazza-viva
npm ci
```

That's it for dependencies. Now bootstrap the database:

```bash
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
```

This creates `prisma/dev.db` and seeds it with 50+ real Forlì events.

## Start the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You should see the seeded event feed, with a working map, calendar, and search.

:::tip First-run checklist
- Hot reload is on by default.
- Sign up with any email + password — accounts live only in your local SQLite file.
- The first event card you see is real data from `prisma/seed.ts`.
:::

## Next step

Now that the app is running, go to the **[Quick start](./quick-start.md)** to organize your first event and accept tickets in development mode.

## Verifying your install

Run the full quality gate locally:

```bash
npm run lint
npm run typecheck
npm run test:run
```

All three should pass on a fresh clone. If any fail, see [troubleshooting](../troubleshooting/common-issues.md).
