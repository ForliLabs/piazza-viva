---
id: contributing
title: Contributing
description: How to contribute code, docs, and translations to PiazzaViva.
---

# Contributing

Grazie for considering a contribution to PiazzaViva! This page describes how to get changes merged.

## Code of conduct

By participating you agree to the [Code of Conduct](./code-of-conduct.md). Be excellent.

## Where to start

| Want to | Look at |
|---|---|
| Fix a bug | [Issues tagged `bug`](https://github.com/ForliLabs/piazza-viva/issues?q=label%3Abug) |
| Add a feature | [Issues tagged `enhancement`](https://github.com/ForliLabs/piazza-viva/issues?q=label%3Aenhancement) — comment before starting |
| Improve docs | This entire site lives in `website/docs/` |
| Add an event scraper | See [scrapers guide](../guides/scrapers.md) |
| Translate UI | Add a locale file under `src/lib/i18n/` |

## Dev workflow

```bash
git clone https://github.com/ForliLabs/piazza-viva.git
cd piazza-viva
npm ci
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

Before pushing:

```bash
npm run lint
npm run typecheck
npm run test:run
```

All three must pass. CI runs the same commands.

## Branching

```bash
git checkout -b feat/short-description
# or fix/, docs/, chore/, refactor/
```

## Commits

We don't enforce a strict format, but please write descriptive commit messages. Squash trivially-related commits before opening the PR.

## Pull requests

Open a PR against `main`. The template asks for:

- **What** changed
- **Why**
- **How to test**
- Screenshots if UI
- Linked issue (`Closes #123`)

CI will check:

- Lint (`eslint`)
- Types (`tsc --noEmit`)
- Unit tests (`vitest`)
- E2E smoke (`playwright`)

A maintainer reviews within a few days.

## Code style

- **TypeScript strict mode.** No `any` unless absolutely necessary, and then with a comment explaining why.
- **Server Components by default.** Add `"use client"` only when you need browser APIs.
- **Tailwind + `cn()`** for styling. No CSS-in-JS.
- **Italian for user-facing strings**, English for code, comments, identifiers, and docs.
- **API route handlers** must `return Response.json({...})` (or `NextResponse.json`). Always catch and translate errors to the documented error shape.
- **`lib/` is pure.** Never import from `app/`. Import the Prisma client from `@/lib/db`.

## Tests

- New `lib/` modules require unit tests. Place them in `tests/unit/<module>.test.ts`.
- API route changes ideally come with a Playwright smoke test.
- Use `vitest` `describe`/`it`/`expect`. Mock external services through the patterns in `tests/unit/_helpers/`.

## Docs

This site (`website/`) is built with Docusaurus. To preview:

```bash
cd website
npm install
npm start
```

Markdown lives in `website/docs/`. The sidebar config is in `website/sidebars.ts`.

## Release process

PiazzaViva follows semver after 1.0. Before 1.0, expect breaking changes in minors. Releases are tagged on `main` and announced in the [changelog](./changelog.md).

## Recognition

Every merged contributor is added to the README's contributors section.
