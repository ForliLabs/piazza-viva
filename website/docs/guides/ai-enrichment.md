---
id: ai-enrichment
title: AI enrichment
description: How OpenAI powers classification, search, and translation — with heuristic fallbacks.
---

# AI enrichment

`src/lib/ai.ts` wraps every AI call in PiazzaViva. The module is designed around one principle: **AI is an accelerator, not a dependency**. Every feature works without `OPENAI_API_KEY`.

## What it does

| Feature | With OpenAI | Without |
|---|---|---|
| Category classification | LLM zero-shot | Keyword heuristic on title/description |
| Description enhancement | LLM rewrite for tone + length | No-op |
| IT ↔ EN translation | LLM | Skipped; UI shows original |
| Natural-language search | LLM extracts filters from query | Plain full-text search |
| Search copilot | LLM "did you mean" + suggestions | No suggestions |

## Configuration

```env
OPENAI_API_KEY="sk-..."
OPENAI_MODEL="gpt-4o-mini"   # optional; default is gpt-4o-mini
```

`gpt-4o-mini` is the default because the cost/quality ratio is unbeatable for short-text classification. You can override with any chat-completions-compatible model.

## Cost model

Per 1000 events ingested:

- Classification: ~1 token in, 5 tokens out → < €0.01
- Enhancement: ~200 tokens in, 200 tokens out → ~€0.05
- Translation: ~300 tokens in, 300 tokens out → ~€0.07

A typical Forlì-scale deployment costs **under €5/month** in OpenAI bills.

## Code shape

Every AI call has the same skeleton:

```ts
// src/lib/ai.ts
export async function classifyCategory(title: string, description: string) {
  if (!process.env.OPENAI_API_KEY) {
    return heuristicClassify(title, description);  // deterministic fallback
  }
  try {
    return await llmClassify(title, description);  // OpenAI call
  } catch (err) {
    logger.warn({err}, 'AI classification failed, falling back');
    return heuristicClassify(title, description);
  }
}
```

Three guarantees:

1. **No key → no call.** The function short-circuits to the heuristic.
2. **Network error → no crash.** The catch falls back; the caller never sees an exception.
3. **No silent data loss.** Every fallback is logged with structured context.

## Search NLU

When a user types `concerti gratis sabato sera in centro`, the search endpoint:

1. Hits `lib/ai.ts` `parseSearchQuery` which (with OpenAI) extracts:
   - `category=musica`
   - `priceMax=0`
   - `from=next_saturday_18:00`
   - `to=next_saturday_24:00`
   - `area=centro_storico`
2. Runs the structured query against Prisma.
3. Falls back to keyword search if the LLM fails to parse.

## Rate limiting

OpenAI calls share a token-bucket limiter (60 req/min by default) to avoid burst spikes against an OpenAI rate limit during scraper runs. Configure with `AI_RATE_LIMIT` if you have a higher tier.

## Caching

Classification results are cached per `(title, description)` hash for 30 days. Translations cache forever (events don't usually change their language). The cache lives in the Prisma `Event` row itself — there's no separate Redis.

## Privacy

The only data sent to OpenAI:

- Event titles and descriptions (public).
- User search queries (anonymous; not associated with a userId).

No PII, no payment data, no ticket holders' info ever reaches an LLM.
