---
id: scrapers
title: Configure scrapers
description: Ingest events automatically from ForlìToday, UniBO, and the Comune di Forlì.
---

# Configure scrapers

PiazzaViva ships with a small set of RSS / HTML adapters that crawl public sources and normalize them into the event schema. Each adapter is a module under `src/lib/scrapers/`.

## Available adapters

| Adapter | Source | Cadence |
|---|---|---|
| `forlitoday` | [ForlìToday RSS](https://www.forlitoday.it/) | hourly |
| `university` | UniBO Forlì campus calendar | hourly |
| `municipal` | Comune di Forlì RSS | hourly |

All adapters share a common interface:

```ts
export interface ScraperAdapter {
  name: string;
  fetch(): Promise<RawEvent[]>;
}
```

The orchestrator in `src/lib/scrapers/index.ts` calls each adapter, deduplicates against existing events (by `source` + `externalId`), normalizes categories via `lib/ai.ts`, and persists drafts.

## Running scrapers

Manually:

```bash
curl -X POST http://localhost:3000/api/scraper/run \
  -H "X-API-Key: $ADMIN_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"adapter":"forlitoday"}'
```

Automatically: `vercel.json` schedules `/api/cron` hourly, which calls all enabled adapters.

## Dedup

Each scraped event has a stable `externalId` (the source URL hash). On re-fetch, the orchestrator:

- Updates `title`, `description`, `dates` if they changed.
- Leaves human-edited fields alone (anything modified after the AI enrichment pass).
- Does not duplicate.

## AI enrichment

Scraped events are minimal. After ingestion, the pipeline:

1. Classifies into a PiazzaViva category (`musica`, `cultura`, `sport`, …).
2. Generates a 200-character `summary`.
3. Translates the description to EN if `OPENAI_API_KEY` is set.
4. Geocodes the venue if address-only.

Without `OPENAI_API_KEY`, classification falls back to a keyword-based heuristic in `lib/ai.ts`.

## Adding a new adapter

Create `src/lib/scrapers/myadapter.ts`:

```ts
import type {ScraperAdapter, RawEvent} from './index';

export const myAdapter: ScraperAdapter = {
  name: 'myadapter',
  async fetch(): Promise<RawEvent[]> {
    const res = await fetch('https://example.com/events.rss');
    const xml = await res.text();
    // parse → return RawEvent[]
    return [];
  },
};
```

Register it in `src/lib/scrapers/index.ts`:

```ts
import {myAdapter} from './myadapter';

export const adapters = [forlitoday, university, municipal, myAdapter];
```

## Moderation

Scraped events default to `status='published'` for whitelisted sources (`forlitoday`, `university`, `municipal`) and `status='draft'` for new adapters until you trust them. Switch the default in `lib/scrapers/index.ts`.

## Politeness

Adapters respect a 2-second delay between requests to the same host and honor `robots.txt` via the shared HTTP client. Don't bypass these limits — broken scrapers are how partnerships die.
