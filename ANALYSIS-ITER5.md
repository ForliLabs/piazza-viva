# PiazzaViva — Iteration 5: Final Polish, Integration & Launch Readiness

> **Date**: July 2025
> **Repository**: `forli/piazza-viva`
> **Iteration**: 5 of 5 (FINAL)
> **Analyst**: Automated deep-dive
> **Previous**: ANALYSIS.md → ANALYSIS-ITER2.md → ANALYSIS-ITER3.md → ANALYSIS-ITER4.md

---

## Iteration 4 Recap — What Was Built

The 13 commits since Iteration 3 added 13 new features, bringing the total to **57 committed features across 4 iterations**. Here's the verified state of everything built in Iteration 4:

| # | Feature | Commits | Maturity | Notes |
|---|---------|---------|----------|-------|
| 45 | Prisma Schema Extension (Iter4) | `8484fb2` | ✅ COMPLETE | 22 models now: added Venue, Payout, Waitlist, EventRequest, OrganizerVerification, EventReport, FunnelEvent |
| 46 | Stripe Connect Marketplace | `5663832` | ⚠️ SIMULATED | Onboard/status/payouts/commission APIs exist (4 routes), payout dashboard component. Onboarding link is simulated (not real Stripe OAuth). 159 LOC in lib |
| 47 | Venue Intelligence Graph | `cad499b` | ✅ COMPLETE | Full CRUD, search, claim/approve flow, venue extraction/migration from free-text, `/venues/[slug]` pages. 190 LOC in lib, 3 API routes |
| 48 | Progressive Onboarding | `3f99ab4` | ✅ COMPLETE | Interest picker, step progression, feature gates, completion scoring, profile progress bar. 108 LOC in lib |
| 49 | WCAG 2.1 Accessibility | `f1ccdca` | ✅ COMPLETE | Skip navigation, live regions, focus trap, reduced-motion hook, a11y utilities. 84 LOC across 2 components |
| 50 | Observability Dashboard | `5c34d7b` | ⚠️ IN-MEMORY | Structured logger, request IDs, metrics collection, recent errors, uptime. No persistence layer. 126 LOC |
| 51 | Waitlist & Demand Signals | `2364b96` | ✅ COMPLETE | Join/leave/notify/expire/claim flow, demand requests with upvotes, capacity checks. Most complete module at 208 LOC |
| 52 | Offline-First Caching | `c54b933` | ⚠️ PARTIAL | Service worker registered, offline indicator component. Actual caching strategy depends on sw.js completeness |
| 53 | Organizer Verification | `84caf45` | ✅ COMPLETE | Document submission, admin review queue, 4-tier system (unverified→verified→municipal→featured), trust badges, event reports. 150 LOC |
| 54 | Analytics & Funnels | `bfa4675` | ✅ COMPLETE | 6-stage funnel tracking, attribution by channel, organizer/platform dashboards, funnel visualization component. 192 LOC |
| 55 | Calendar Sync & .ics | `2d49365` | ✅ COMPLETE | ICS generation, Google/Outlook deep links, token-authenticated personal feeds, add-to-calendar button. 187 LOC |
| 56 | Admin Navigation Wiring | `f87e854` | ✅ COMPLETE | All iter4 admin pages linked in navigation (verifications, analytics, health) |
| 57 | Iter4 Analysis Document | `6b0e4c1` | ✅ COMPLETE | Comprehensive analysis with 10 feature proposals and roadmap |

### Codebase Statistics (Current State)

| Metric | Value | Δ from Iter 3 |
|--------|-------|---------------|
| **Total Commits** | 57 | +13 |
| **Source Files** | 188 | +75 |
| **Lines of Code** | ~15,500 (src + prisma) | +4,500 |
| **Prisma Models** | 22 | +7 |
| **API Routes** | 56 | +19 |
| **Page Routes** | 25 | +5 |
| **Components** | 38 | +8 |
| **Lib Modules** | 29 | +9 |
| **Test Files** | 5 | — (unchanged) |
| **Dependencies** | ~30 packages | — |

### Lines of Code by Directory

| Directory | LOC | % of Total |
|-----------|-----|------------|
| `src/app` (pages + API routes) | 5,850 | 38% |
| `src/lib` (business logic) | 4,937 | 32% |
| `src/components` (UI) | 3,690 | 24% |
| `prisma` (schema) | 730 | 5% |
| `tests` | 352 | 2% |

---

## Part 1: Core Feature Extraction

### Primary Purpose
PiazzaViva is a hyperlocal event discovery and ticketing marketplace for small-to-mid Italian cities, starting with Forlì (pop. 118K). It solves the fragmented "What's happening tonight?" problem by aggregating manual listings, scraped feeds, and AI-enhanced content into a unified, map-enabled platform with integrated ticketing, Stripe Connect payouts, and community features.

### Core Features (Top 7)

1. **Event Discovery Engine** — Category/date/city-filtered listings, interactive Leaflet map, full-text search with autocomplete, calendar view, AI-powered NLU search, RSS scraping pipeline
2. **Ticketing & Marketplace** — QR-code tickets with check-in, Stripe checkout, Stripe Connect organizer payouts, capacity management, student/group discounts, waitlist with auto-notification
3. **Personalization & Engagement** — 4-factor recommendation engine, personalized digest, progressive onboarding with interest picker, notification orchestrator (email/push/in-app), calendar sync
4. **Organizer Platform** — Self-service dashboard with analytics, event CRUD (create/edit/duplicate/cancel), attendee management, verification tiers with trust badges, public profiles, conversion funnels
5. **Content Intelligence** — RSS scraper pipeline, AI classification/enhancement/translation, admin curation queue, multi-source ingestion, automated venue extraction
6. **Social & Community** — Comments, "Who's going?", social sharing (WhatsApp/Telegram/X/Facebook), SSE live status, event photo galleries, demand signal requests
7. **Multi-City & Venue Infrastructure** — City model with geographic scoping, venue intelligence graph with claiming, expandable architecture, JSON-LD structured data

### Technical Stack
- **Framework**: Next.js 16 (App Router, React 19, Server Components)
- **Database**: Prisma 7.8 + SQLite/LibSQL (22 models, Turso-compatible)
- **Styling**: Tailwind CSS 4 + CVA + clsx + tailwind-merge
- **Maps**: Leaflet + React-Leaflet + OpenStreetMap
- **Payments**: Stripe (Checkout Sessions + Webhooks + Connect)
- **AI**: OpenAI API with graceful fallback heuristics
- **Testing**: Vitest (unit) + Playwright (E2E)
- **CI/CD**: GitHub Actions + Vercel (CDG1 region, Paris)
- **Architecture**: Event bus pub/sub + DB-backed job queue + cron + SSE + service worker

### Target Users
1. **Primary**: Residents of Forlì and surrounding Romagna towns seeking local events — especially 18-35 year-olds
2. **Secondary**: Event organizers (associations, venues, cultural operators, university clubs) needing promotion + ticketing
3. **Tertiary**: University of Bologna–Forlì campus students (6K+ including Erasmus), tourists, municipal administrators

### Unique Differentiators
1. **Hyperlocal density** — Laser-focused on one city's complete event graph, not diluted across millions
2. **AI content enrichment** — Automated classification, enhancement, and translation of scraped data
3. **Italian-first design** — i18n with Italian primary, WhatsApp-centric sharing (85% IT penetration)
4. **Full vertical integration** — Discovery → RSVP → Payment → QR check-in → Post-event photos
5. **Venue intelligence graph** — First-party venue data with claiming, capacity, accessibility — creates structural moat
6. **Trust infrastructure** — 4-tier organizer verification with municipal partner tier — unique for hyperlocal

---

## Part 2: Market Potential Analysis

### Market Size

| Metric | Estimate | Methodology |
|--------|----------|-------------|
| **TAM** (Total Addressable Market) | **€180M/year** | Italy's local event ticketing + promotion: ~8,000 comuni × avg €22K/year |
| **SAM** (Serviceable Addressable Market) | **€12M/year** | Emilia-Romagna region (330 comuni, higher cultural density): ~330 × €36K |
| **SOM** (Serviceable Obtainable Market) | **€450K/year** | Forlì metro (180K people, ~1,200 ticketed events/year × €25 avg × 5% commission) + B2G |
| **Year-3 Target** | **€2M/year** | Expand to 10 Romagna cities (Cesena, Ravenna, Rimini, Faenza, Imola, etc.) |

### Competitive Landscape

| Competitor | Strengths | Weaknesses | PV Advantage |
|-----------|-----------|------------|--------------|
| **Facebook Events** | Massive user base, social graph | Declining 18-34 engagement in Italy, no ticketing, algorithmic burial | Dedicated hyperlocal UX, integrated ticketing |
| **Eventbrite** | Global brand, proven ticketing | €0.79 + 3.5% fees, focuses on 500+ events, no Italian local discovery | Serves 50-500 niche, lower fees, map-first |
| **ForlìToday** | Local brand, established audience | Article-based, no structured data, no ticketing | Structured search, calendar, map, AI content |
| **Dice.fm** | Beautiful UX, strong music vertical | Music-only, major cities only | All categories, hyperlocal, community-oriented |
| **WhatsApp Communities** | Zero friction, high engagement | Unstructured, no discovery, no ticketing | Complements WhatsApp (share buttons) |

### Current Traction

| Metric | Value | Assessment |
|--------|-------|------------|
| Commits | 57 | Active development across 4 full iterations |
| Contributors | 1 (solo developer) | Risk: bus factor = 1 |
| Stars/Forks | N/A (private) | Pre-launch, no public traction yet |
| Test Coverage | 5 files, ~38 assertions | Functional but thin — no iter4 tests |
| API Surface | 56 endpoints | Comprehensive — covers full platform lifecycle |
| Data Models | 22 Prisma tables | Mature, well-indexed schema |
| Lines of Code | ~15,500 | Lean for 57 features — good code density |

### Adoption Barriers
1. **Cold-start problem** — No events = no users = no organizers = no events
2. **Zero real-world deployment** — Everything runs on localhost; no production data
3. **Stripe Connect not live** — Can't legally operate marketplace without real onboarding
4. **Solo developer** — Bus factor of 1, no community, no documentation
5. **No mobile app** — PWA only; App Store presence expected by Italian users

### Growth Opportunities
1. **University partnership** — Captive audience of 6K+ students, club events, Erasmus community
2. **Municipal B2G contracts** — Italian comuni have cultural event budgets; PV can be the official platform
3. **Sagra/festival season** — 500+ food festivals in Emilia-Romagna summer/fall = high-density content
4. **Tourism integration** — Connect with Romagna tourism board for visitor event discovery

---

## Part 3: Next-Gen Feature Proposals (Iteration 5 — FINAL)

### Previously Built (DO NOT OVERLAP)

- **Iter 1** (17): DB, auth, map, PWA, OG images, RSS scraper, i18n, ticketing, organizer dashboard, digest
- **Iter 2** (13): Search, Stripe payments, email, admin/moderation, mobile nav, recurring events, SEO/JSON-LD, social sharing, SSE, recommendations
- **Iter 3** (14): Job queue, event bus, Vercel/CI, image upload, organizer self-service, notification orchestrator, comments/social, multi-city, testing, AI content
- **Iter 4** (13): Stripe Connect, venue graph, progressive onboarding, WCAG 2.1, observability, waitlist/demand, offline-first, organizer verification, analytics/funnels, calendar sync

### Previously Proposed (DO NOT OVERLAP)

- **Iter 1 proposals**: Social sharing, search/NLU, recommendations, recurring events, Stripe, email, JSON-LD, SSE, admin, mobile nav
- **Iter 2 proposals**: Job queue, event bus, CI/CD, upload, notifications, self-service, multi-city, comments, testing, AI content
- **Iter 3 proposals**: Stripe Connect, venue graph, onboarding, WCAG, observability, waitlist, offline-first, verification, analytics, calendar sync
- **Iter 4 proposals**: Rate limiting/abuse, real-time collaborative editing, embed widget, public API/SDK, Telegram bot, multi-language event support, group planning, gamification, sponsor marketplace, municipal API sync

### Iteration 5 Focus: Polish, Integration, Production-Readiness, Final Differentiators

These 10 features focus on **closing integration gaps, hardening for production, expanding the moat, and delivering the 3 capabilities that will define PiazzaViva's market identity**. No more feature sprawl — this is about making the existing 57 features work together flawlessly and adding the final pieces that create defensible differentiation.

| # | Feature Name | Description | Why Implement | Complexity | Impact |
|---|--------------|-------------|---------------|------------|--------|
| 1 | **End-to-End Integration Test Suite** | Comprehensive test coverage across all 57 features: unit tests for every lib module, API integration tests for critical flows (auth→create→ticket→checkout→check-in), E2E smoke tests for all 25 page routes, contract tests for Stripe/AI integrations. Target: 80%+ line coverage. | Zero iter4 features have tests. Can't ship to production without confidence in the 56 API endpoints. Tests are the prerequisite for every other feature in this iteration. | High | 9 |
| 2 | **Production Database Migration** | Migrate from SQLite to Turso (LibSQL) for production with connection pooling, automated backups, read replicas, and migration scripts. Include seed data pipeline for 50+ real Forlì events scraped from ForlìToday/Facebook/university calendars. | SQLite is dev-only; Turso is the production path for Prisma + edge. Without real data, the platform is a demo. | Medium | 9 |
| 3 | **Real Stripe Connect Integration** | Replace simulated onboarding with actual Stripe Connect Express OAuth flow, real KYC, live payment splits with `transfer_data`, webhook handlers for `account.updated`/`transfer.created`/`payout.paid`, Italian fattura elettronica compliance helpers. | Currently simulated — can't operate marketplace. This is the single biggest blocker to revenue. Legal requirement for any paid event. | High | 10 |
| 4 | **Rate Limiting & Security Hardening** | Add rate limiting to all API routes (express-rate-limit or Vercel Edge Middleware), CSRF protection, input sanitization (zod validation on every endpoint), API key auth for cron/admin routes, brute-force protection on auth endpoints, Content Security Policy headers. | 56 unprotected API endpoints in production = security incident waiting to happen. No rate limiting means a single script can exhaust the DB. | Medium | 9 |
| 5 | **Event Data Seeder & Scraper Pipeline** | Production-grade RSS/web scraper that actually runs: ForlìToday RSS parser, university event calendar integration, Facebook Graph API connector (public pages), municipal event feed parser. Deduplication, AI classification, human review queue. Cron-scheduled via existing job queue. | Cold-start problem is existential. Need 50+ real events at launch. Current scraper is a stub — needs real parsers for real sources. | Medium | 8 |
| 6 | **Comprehensive Error Boundaries & UX Polish** | Add React error boundaries to every page layout, loading skeletons for all data-fetching pages, empty states for all list views, toast notification system, form validation UX (inline errors, focus management), 404/500 custom pages, optimistic UI for RSVP/comment/waitlist. | Current app has no loading states, no error recovery, no empty states. First-time user with no events sees a blank page. Unusable in production. | Medium | 8 |
| 7 | **Organizer Onboarding Funnel** | Guided flow for organizers: landing page explaining value prop, account creation with role selection, Stripe Connect setup wizard, first event creation walkthrough with templates (concert, sagra, university club, exhibition), post-publish checklist (share on WhatsApp, add to venue, set capacity). | Organizer acquisition is the supply-side of the marketplace. Currently no onboarding beyond "create account". Need to reduce friction from "interested" to "first event published" to under 10 minutes. | Medium | 7 |
| 8 | **Monitoring & Alerting Pipeline** | Persist observability data to DB (not in-memory), add Sentry error tracking integration, uptime monitoring for critical paths, Slack/email alerting for: payment failures, job queue stalls, scraper failures, error rate spikes. Admin health dashboard with real data. | Current observability is in-memory — restarts lose all metrics. Can't operate production without knowing when things break. | Medium | 8 |
| 9 | **Embed Widget & Public API** | Embeddable `<iframe>` widget for venue/organizer websites showing their upcoming events (configurable theme, size, city filter). Read-only public API with API key auth for GET endpoints (events, venues, cities). OpenAPI/Swagger documentation. | Creates distribution beyond piazzaviva.it — every venue/organizer website becomes a channel. Public API enables ecosystem (Telegram bots, municipal dashboards, tourism apps). | Medium | 7 |
| 10 | **Launch Playbook & Documentation** | Comprehensive README with architecture diagram, deployment guide (Vercel + Turso + Stripe setup), environment variable reference, local development guide. CONTRIBUTING.md. API documentation. Launch checklist: domain setup, SSL, DNS, Stripe live mode, first 50 events, 5 organizers, university partnership email template. | Bus factor = 1. No documentation. No one else can deploy, contribute, or understand the system. Launch playbook converts "impressive code" into "operational platform". | Low | 8 |

### Scoring Rationale

**Why these 10?** This final iteration follows a clear philosophy: **"Make it real."** After 4 iterations of feature building, the platform has every capability needed but lacks the connective tissue for production:

- **Features 1, 4, 6, 8** = Production-readiness (tests, security, UX, monitoring)
- **Features 2, 3, 5** = Remove launch blockers (real DB, real payments, real data)
- **Features 7, 9, 10** = Growth enablers (organizer acquisition, distribution, documentation)

---

## Part 4: Implementation Roadmap

### Feature 1: End-to-End Integration Test Suite
- **Effort Estimate**: 4 person-weeks
- **Prerequisites**: Vitest + Playwright already configured; test database isolation setup
- **Implementation Phases**:
  1. **Lib Module Unit Tests** (Week 1): Tests for all 29 lib modules — priorities: `stripe-connect.ts`, `venues.ts`, `verification.ts`, `waitlist.ts`, `analytics.ts`, `calendar.ts`, `onboarding.ts`, `notifications.ts`. Use mocked Prisma client. Target: 100% function coverage for business logic.
  2. **API Integration Tests** (Week 2): Test critical flows end-to-end against test DB: auth flow (register→login→session→logout), event lifecycle (create→edit→publish→attend→ticket→check-in), payment flow (checkout→webhook→payout), organizer flow (register→verify→create event→view analytics). Use `supertest` or direct route handler invocation.
  3. **E2E Smoke Tests** (Week 3): Playwright tests for all 25 page routes — verify render without crash, correct data display, navigation between pages. Critical user journeys: homepage→event detail→RSVP, login→dashboard→create event, admin→moderation→approve.
  4. **CI Integration & Coverage** (Week 4): Add coverage reporting to CI pipeline, set 80% threshold gate, add E2E to CI (with Playwright container), add visual regression snapshots for key pages.
- **Success Metrics**: ≥80% line coverage; all 25 pages render without errors in E2E; CI pipeline catches regressions before merge; zero false-positive test failures
- **Risks & Mitigations**: Test DB isolation complexity → use Prisma's `$transaction` rollback pattern; Playwright flakiness → use `toPass` retries with 3 attempts; CI time budget → parallelize unit and E2E stages

### Feature 2: Production Database Migration
- **Effort Estimate**: 2 person-weeks
- **Prerequisites**: Turso account, Prisma LibSQL adapter, DNS for production domain
- **Implementation Phases**:
  1. **Turso Setup & Migration** (Week 1): Create Turso database, configure Prisma LibSQL adapter, run all 22 model migrations, set up connection pooling (Turso embedded replicas), add `DATABASE_URL` to Vercel env vars, verify all 56 API routes work against Turso.
  2. **Seed Data Pipeline** (Week 2): Build seed script that ingests 50+ real Forlì events (scrape ForlìToday, university calendar, manual entry), create 5 real organizer accounts, populate 15 real venues from OpenStreetMap/Google Places, generate realistic attendances/RSVPs. Add `npx prisma db seed` command.
- **Success Metrics**: All 22 models migrated with zero data loss; seed script populates 50+ events in <30 seconds; read latency ≤10ms from CDG1 (Paris) region; automated daily backups configured
- **Risks & Mitigations**: LibSQL compatibility edge cases → test every Prisma query pattern; migration failures → use transactional migrations with rollback; seed data stale → schedule monthly re-scrape

### Feature 3: Real Stripe Connect Integration
- **Effort Estimate**: 4 person-weeks
- **Prerequisites**: Stripe account upgraded to Connect, Italian commercialista consultation, terms of service for organizer payouts
- **Implementation Phases**:
  1. **OAuth Flow** (Week 1): Replace simulated onboarding with Stripe Connect Express OAuth, handle `account.updated` webhook for KYC completion tracking, store `stripeAccountId` and onboarding status in User model, add Italian-language onboarding guide.
  2. **Payment Splitting** (Week 2): Modify `/api/checkout` to create `PaymentIntents` with `transfer_data` and `application_fee_amount`, implement commission calculation by organizer tier (5% default, 3% verified, 2% municipal partner), handle partial refunds.
  3. **Payout Management** (Week 3): Wire real payouts via Stripe Transfers API, implement 7-day payout delay for new organizers (fraud protection), build payout reconciliation job (scheduled via existing job queue), Italian fattura elettronica export helpers.
  4. **Compliance & Testing** (Week 4): Test with Stripe test mode end-to-end, add webhook signature verification, implement idempotent webhook processing, add Stripe Dashboard link in admin panel, handle edge cases (account deactivation, failed payouts, disputes).
- **Success Metrics**: ≥5 organizers complete Stripe Connect onboarding; first real payout within 14 days of launch; ≤2% payout failure rate; zero webhook processing errors
- **Risks & Mitigations**: Italian fiscal regulations → consult commercialista pre-launch; KYC friction → provide step-by-step Italian guide with screenshots; chargeback exposure → 7-day hold + dispute automation

### Feature 4: Rate Limiting & Security Hardening
- **Effort Estimate**: 2 person-weeks
- **Prerequisites**: Vercel Edge Middleware support, zod already in stack
- **Implementation Phases**:
  1. **Rate Limiting & Input Validation** (Week 1): Add Vercel Edge Middleware with sliding-window rate limits (100 req/min general, 10 req/min auth, 5 req/min payments), add zod validation schemas to all 56 API routes (request body + query params), sanitize all user-generated content (XSS prevention).
  2. **Auth Hardening & Headers** (Week 2): Add CSRF token to all state-changing routes, implement brute-force protection (exponential backoff after 5 failed logins), upgrade cron/admin routes to require API key auth (not just session), add comprehensive CSP/HSTS/X-Frame-Options headers, audit all `@default` values in Prisma schema for injection safety.
- **Success Metrics**: Zero unvalidated API inputs; rate limiting blocks >99% of abuse attempts; Lighthouse security audit passes; zero XSS vectors in user content rendering
- **Risks & Mitigations**: Rate limits too aggressive → start permissive (200 req/min) and tighten based on usage data; zod migration tedious → prioritize payment and auth routes first; CSP breaks third-party scripts → test thoroughly in staging

### Feature 5: Event Data Seeder & Scraper Pipeline
- **Effort Estimate**: 3 person-weeks
- **Prerequisites**: Target RSS/calendar feed URLs identified, AI classification (already built)
- **Implementation Phases**:
  1. **ForlìToday RSS Parser** (Week 1): Build real RSS parser for forlitoday.it event feed (extract title, date, venue, description, image), map to Event model, deduplicate by title+date similarity (Levenshtein ≤0.3), auto-classify via existing AI endpoint, queue for human review.
  2. **University & Municipal Feeds** (Week 2): Parse University of Bologna–Forlì campus event calendar, integrate with Comune di Forlì institutional feed (if API available), build Facebook public page scraper for 10 top Forlì event pages (respecting rate limits and TOS).
  3. **Pipeline Orchestration** (Week 3): Wire scrapers into existing job queue with hourly cron schedule, add scraper health monitoring to admin dashboard, build deduplication confidence scoring, implement auto-publish for high-confidence events and review queue for low-confidence.
- **Success Metrics**: ≥50 real events ingested at launch; ≥5 new events/week from automated scraping; ≤10% duplicate rate; human review queue ≤20 events/week
- **Risks & Mitigations**: RSS feed format changes → add schema validation + alerts on parse failures; Facebook rate limits → conservative polling (every 6 hours); low-quality scraped data → mandatory human review for first 100 events

### Feature 6: Comprehensive Error Boundaries & UX Polish
- **Effort Estimate**: 2.5 person-weeks
- **Prerequisites**: Toast library selection (sonner or react-hot-toast), loading skeleton design
- **Implementation Phases**:
  1. **Error Recovery & Loading States** (Week 1): Add React error boundaries to all 25 page layouts with retry buttons, implement loading skeletons (shimmer) for event lists, event detail, dashboard, map. Create empty state components for: no events, no search results, no notifications, no tickets, no attendees.
  2. **Form UX & Feedback** (Week 2): Add inline validation errors with focus management to all forms (event creation, profile, login, register, comment), implement toast notification system for success/error feedback, add optimistic UI updates for RSVP, comment, and waitlist actions.
  3. **Error Pages & Edge Cases** (Day 11-14): Custom 404 page with event suggestions, custom 500 page with error report, handle expired sessions gracefully (redirect to login with return URL), handle sold-out events (show waitlist instead of broken checkout).
- **Success Metrics**: Zero blank/broken pages in any state (empty, loading, error); all form submissions show immediate feedback; Core Web Vitals CLS ≤0.1 (no layout shift from loading states)
- **Risks & Mitigations**: Optimistic UI conflicts with server state → reconcile on response, show warning on conflict; loading skeleton design effort → use shadcn/ui skeleton primitives; error boundary swallows useful errors → log to observability before displaying fallback

### Feature 7: Organizer Onboarding Funnel
- **Effort Estimate**: 2.5 person-weeks
- **Prerequisites**: Stripe Connect live (Feature 3), event creation form (already built), verification flow (already built)
- **Implementation Phases**:
  1. **Landing Page & Account Setup** (Week 1): Build `/organizers/join` landing page with value proposition (free event promotion, integrated ticketing, analytics), social proof (mock testimonials initially), role selection during registration (attendee vs organizer), Italian-language copy.
  2. **First Event Wizard** (Week 2): Step-by-step event creation wizard with templates (Concerto, Sagra, Evento Universitario, Mostra, Sport), pre-filled fields from template, image suggestions, venue autocomplete from venue graph, capacity/pricing guidance based on category.
  3. **Post-Publish Checklist** (Day 11-14): After first event published, show actionable checklist: share on WhatsApp (pre-filled message), claim venue, set up Stripe Connect, get verified. Track completion and send reminder emails at day 3 and day 7.
- **Success Metrics**: Organizer registration-to-first-event time ≤10 minutes; ≥60% of organizers publish first event within 24 hours; ≥30% complete post-publish checklist within 7 days
- **Risks & Mitigations**: Template events look fake → mark as "Bozza" (draft) by default; low organizer acquisition → partner with university clubs (guaranteed 20+ organizers); Stripe Connect friction → make it optional (free events don't need it)

### Feature 8: Monitoring & Alerting Pipeline
- **Effort Estimate**: 2 person-weeks
- **Prerequisites**: Sentry account (free tier), Slack webhook for alerts
- **Implementation Phases**:
  1. **Persistent Metrics & Sentry** (Week 1): Migrate observability from in-memory to DB-backed metrics table (5-minute aggregations, 90-day retention), integrate Sentry SDK (client + server), configure source map uploads in CI, tag errors with user role + city + endpoint, set up error grouping rules.
  2. **Alerting & Dashboard** (Week 2): Configure alerts: Slack notification for P0 errors (payment failures, auth errors, job queue stalls), email digest for daily error summary, add real-time admin health dashboard with: error rate (5-min windows), API latency p50/p95/p99, job queue depth, scraper status, active SSE connections. Add uptime checks via Vercel/UptimeRobot for homepage, event API, checkout.
- **Success Metrics**: MTTD (mean time to detection) ≤5 minutes for P0 errors; zero unnoticed payment failures; observability data persists across deploys; admin dashboard loads real metrics
- **Risks & Mitigations**: Sentry cost → aggressive sampling (10% OK, 100% errors); alert fatigue → start with P0 only, expand after tuning; metrics DB bloat → 5-minute aggregation + 90-day rolling window

### Feature 9: Embed Widget & Public API
- **Effort Estimate**: 3 person-weeks
- **Prerequisites**: API key infrastructure (Feature 4), CORS configuration
- **Implementation Phases**:
  1. **Public API** (Week 1): Add read-only API key authentication layer, expose GET endpoints for events (filtered by city/category/date), venues, and cities. Add OpenAPI 3.1 spec with Swagger UI at `/api/docs`. Rate limit: 1000 req/hour per API key.
  2. **Embed Widget** (Week 2): Build embeddable widget as standalone JS bundle (`piazzaviva-widget.js`), configurable via data attributes (city, category, organizer, theme, size). Renders mini event list with branding. Widget builder page in organizer dashboard with copy-paste code snippet.
  3. **Distribution & Docs** (Week 3): Create developer documentation page, add widget showcase with live preview, reach out to 5 Forlì venues to embed on their websites, track embed impressions as attribution source in analytics.
- **Success Metrics**: ≥3 external websites embed widget within 60 days; API serves ≥100 requests/day from external consumers; OpenAPI spec passes validation; widget loads in ≤500ms
- **Risks & Mitigations**: Widget security → sandbox in iframe with `allow-scripts` only; API abuse → rate limiting + API key revocation; widget styling conflicts → use shadow DOM or iframe isolation

### Feature 10: Launch Playbook & Documentation
- **Effort Estimate**: 1.5 person-weeks
- **Prerequisites**: All other features in this iteration complete (or at least Features 2, 3, 4)
- **Implementation Phases**:
  1. **Technical Documentation** (Week 1): Comprehensive README with architecture diagram (Mermaid), deployment guide (Vercel + Turso + Stripe + Sentry setup), environment variable reference (every `process.env` documented), local development guide (clone → install → seed → run), API endpoint reference. CONTRIBUTING.md with code style, PR process, testing requirements.
  2. **Launch Checklist & Playbook** (Day 8-10): Step-by-step launch playbook: domain setup (`piazzaviva.it`), DNS configuration, Stripe live mode activation, first 50 events seeded, 5 organizer accounts created, university partnership email template, social media launch posts, press release template for local media (ForlìToday, Corriere Romagna). Include rollback procedure and incident response playbook.
- **Success Metrics**: New developer can clone-to-running in ≤15 minutes; launch checklist has ≤0 ambiguous steps; all environment variables documented with examples; README renders correctly on GitHub
- **Risks & Mitigations**: Documentation staleness → add "last verified" dates; playbook assumptions → test with a fresh machine; launch timing → align with Forlì event season (September = university start, or June = sagra season)

---

## Part 5: Executive Summary

```
┌─────────────────────────────────────────────────────────┐
│ PROJECT VIABILITY SCORECARD (Iteration 5 — FINAL)       │
├─────────────────────────────────────────────────────────┤
│ Current Market Fit:        [7/10] ███████░░░            │
│ Growth Potential:          [9/10] █████████░            │
│ Technical Foundation:      [8/10] ████████░░            │
│ Community Health:          [3/10] ███░░░░░░░            │
│ Competitive Position:      [8/10] ████████░░            │
├─────────────────────────────────────────────────────────┤
│ OVERALL SCORE:             [7/10] ███████░░░            │
└─────────────────────────────────────────────────────────┘
```

### Score Justification

| Dimension | Score | Rationale |
|-----------|-------|-----------|
| **Market Fit** | 7 | All platform primitives exist across 57 features. Blocked by Stripe Connect simulation and zero real users. Would jump to 9 with 100 real users and live payments. |
| **Growth Potential** | 9 | Hyperlocal Italian market genuinely underserved. Multi-city + venue graph + B2G creates compound moat. University partnership = captive launch audience. Sagra season = content goldmine. |
| **Technical Foundation** | 8 | Next.js 16 + React 19 + Prisma 7 is state-of-the-art. Event bus + job queue + SSE + AI + 22 data models is architecturally mature. Test coverage (2%) is the gap. |
| **Community Health** | 3 | Solo developer, no contributors, no docs, no public repo. Bus factor = 1. This score stays low until documentation and open-sourcing. |
| **Competitive Position** | 8 | No direct competitor in the Forlì hyperlocal niche. Feature parity with Eventbrite on ticketing, superior on local discovery. Venue graph + verification tiers create unique structural moat. ↑ from 7 due to iter4 additions. |

### Evolution Across All 5 Iterations

| Dimension | Iter 1 | Iter 2 | Iter 3 | Iter 4 | Iter 5 (Now) | Δ |
|-----------|--------|--------|--------|--------|--------------|---|
| Technical Foundation | 6 | 7 | 8 | 8 | 8 | — (mature) |
| Market Readiness | 3 | 5.5 | 6.5 | 7 | 7 | — (needs real deployment) |
| Feature Completeness | 4 | 6.5 | 7.5 | 8.5 | 9.5 | +1 (57 features, near-complete) |
| Revenue Potential | 1 | 4 | 6 | 6 | 6 | — (blocked on live Stripe) |
| Deployment Readiness | 1 | 3 | 7 | 7 | 7 | — (needs prod DB + security) |
| **Overall** | **3** | **5** | **7** | **7** | **7.5** | +0.5 |

### What 57 Features Across 5 Iterations Looks Like

```
DISCOVERY          MONETIZATION       ENGAGEMENT         OPERATIONS
─────────────      ─────────────      ─────────────      ─────────────
☑ Event listings   ☑ Stripe checkout  ☑ Comments         ☑ Job queue
☑ Leaflet map      ☑ QR tickets       ☑ Who's going      ☑ Event bus
☑ Search + NLU     ☑ Connect (sim)    ☑ Social sharing   ☑ CI/CD
☑ Calendar view    ☑ Waitlist         ☑ Push notifs      ☑ Cron jobs
☑ RSS scraper      ☑ Demand signals   ☑ Photo gallery    ☑ Observability
☑ AI classify      ☑ Commission       ☑ SSE live         ☑ Admin panel
☑ AI enhance       ☑ Payout dash      ☑ Digest           ☑ Moderation
☑ AI translate     ☑ Capacity mgmt    ☑ Recommendations  ☑ Health endpoint
☑ Multi-city       ☐ Live payments    ☑ Calendar sync    ☐ Prod DB
☑ Venue graph      ☐ Real KYC         ☑ Progressive      ☐ Full tests
☑ JSON-LD/SEO                         ☑ Onboarding       ☐ Security
☑ OG images                           ☑ i18n             ☐ Error UX
☑ PWA/offline                          ☑ WCAG a11y        ☐ Monitoring
☑ Verification                                           ☐ Documentation
☑ Trust badges
☑ Funnels
```

### The Integration Gap Analysis

Despite 57 features, the platform has critical integration gaps that prevent production launch:

| Gap | Severity | Feature That Closes It |
|-----|----------|----------------------|
| **No test coverage for 48 of 57 features** | 🔴 Critical | Feature 1: Test Suite |
| **SQLite in production** | 🔴 Critical | Feature 2: Turso Migration |
| **Simulated Stripe Connect** | 🔴 Critical | Feature 3: Real Stripe |
| **Zero rate limiting on 56 endpoints** | 🔴 Critical | Feature 4: Security |
| **No real event data** | 🔴 Critical | Feature 5: Scraper Pipeline |
| **No loading/error/empty states** | 🟡 Major | Feature 6: UX Polish |
| **No organizer acquisition funnel** | 🟡 Major | Feature 7: Organizer Onboarding |
| **In-memory observability** | 🟡 Major | Feature 8: Monitoring |
| **No external distribution** | 🟢 Enhancement | Feature 9: Embed Widget |
| **No documentation** | 🟡 Major | Feature 10: Launch Playbook |

### Recommended Execution Order

```
WEEK 1-2    WEEK 3-4    WEEK 5-6    WEEK 7-8    WEEK 9-10
─────────   ─────────   ─────────   ─────────   ─────────
F4:Security F2:Turso    F3:Stripe   F6:UX       F9:Widget
F8:Monitor  F5:Scraper  F1:Tests    F7:Onboard  F10:Docs
                                                 🚀 LAUNCH
```

**Total effort: ~27 person-weeks (6-7 months solo, 3 months with 2 developers)**

### The Verdict

**PiazzaViva is the most feature-complete local event platform never launched.** With 57 features, 22 data models, 56 API endpoints, and 25 page routes, it has more depth than most Series A event-tech startups. The architecture (event bus, job queue, AI pipeline, venue graph) is genuinely sophisticated. The market opportunity (hyperlocal Italian cities with zero modern event discovery) is real and underserved.

**But features without users are just code.** The platform has been in "one more feature" mode for 4 iterations. The critical path is no longer feature development — it is:

1. **🔴 Security + DB + Stripe** (Weeks 1-6) — Make it safe to run in production
2. **🔴 Real data + Tests** (Weeks 3-6) — Prove it works with real Forlì events
3. **🟡 UX polish + Monitoring** (Weeks 5-8) — Make it usable and observable
4. **🟢 Launch** (Week 9-10) — Domain, documentation, 5 organizers, 50 events, go live

**Bottom Line**: Stop building features. Start shipping product. The single most important action is deploying to `piazzaviva.it` with 50 real Forlì events, 5 real organizers, and live Stripe Connect — then letting real user behavior dictate what gets built next. Every day spent adding features to localhost is a day wasted. The code is ready; the product is not. Close the gap.
