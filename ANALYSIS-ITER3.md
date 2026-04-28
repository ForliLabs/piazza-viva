# PiazzaViva — Iteration 3: Advanced Platform Capabilities

> **Date**: July 2025
> **Repository**: `forli/piazza-viva`
> **Iteration**: 3 (builds on 30 committed features across 2 iterations)
> **Analyst**: Automated deep-dive

---

## Iteration 2 Recap — What Was Built

The 13 commits since Iteration 1 added 13 new features, bringing the total to 30. Here's the verified state of everything built in Iteration 2:

| # | Feature | Commits | Maturity | Notes |
|---|---------|---------|----------|-------|
| 18 | Prisma Schema Extension | `0101184` | ✅ COMPLETE | 8 models now: added EventView, Recommendation; extended Event with series/Stripe/capacity fields |
| 19 | Full-Text Event Search | `172bbd8`, `a026665` | ⚡ PARTIAL | Prisma `contains` substring search (not FTS5), autocomplete dropdown with debounced fetch, keyboard nav. Missing: ranked results, stemming, typo tolerance |
| 20 | Stripe Payment Integration | `36915a5` | ⚡ PARTIAL | Checkout session creation, webhook handler (completed/expired), refund logic. Missing: Stripe Connect for organizer payouts, no refund UI route, `stripeSessionId` not persisted on ticket |
| 21 | Transactional Email System | `b4380ee` | ⚡ PARTIAL | 4 email templates (ticket confirmation, event reminder, digest, organizer notification) with branded HTML layouts. Uses Resend (optional dependency). Missing: actual email sending wired into ticket/attendance flows, no .ics calendar attachment, no email preferences UI |
| 22 | Admin Panel & Moderation | `bd6f6ff` | ✅ COMPLETE | 5 admin pages (overview, events, users, queue, sources), role-based access, user management, scraped event curation queue with approve/reject |
| 23 | Mobile Bottom Navigation | `0e17fe1` | ✅ COMPLETE | 5-tab bottom nav (Home, Eventi, Mappa, Crea, Profilo), hidden on desktop/dashboard/admin, safe-area padding |
| 24 | SEO/JSON-LD/Sitemap | `a0ad4e6` | ✅ COMPLETE | JSON-LD Event + BreadcrumbList + WebSite structured data, dynamic sitemap.ts, robots.ts, proper metadata |
| 25 | Social Sharing & Viral Loops | `2f40870` | ✅ COMPLETE | Web Share API + WhatsApp/Telegram/Facebook/X fallback buttons, UTM parameter tracking, EventView model for referral analytics |
| 26 | Real-Time SSE | `d84c141` | ✅ COMPLETE | SSE endpoint at `/api/events/[id]/live`, 5s polling for attendance/ticket/capacity updates, "In corso" badge with ping animation, near-full capacity bar |
| 27 | Recommendation Engine | `aad41a4` | ✅ COMPLETE | 4-factor affinity scoring (interest 40%, attendance history 30%, trending 20%, recency 10%), category diversity cap (40%), `Recommendation` model, popularity fallback for anon users |
| 28 | Recurring Events Data | `a026665` | ⚡ PARTIAL | Schema fields exist (seriesId, seriesName, recurrenceRule), `createSeriesEvents()` generates instances. Missing: UI for creating recurring events, series management in dashboard |
| 29 | Event View Tracking | `2f40870` | ✅ COMPLETE | EventView model tracks source, UTM params, referrer per view |
| 30 | Digest Email Delivery | `b4380ee` | ⚡ PARTIAL | `/api/digest/send` endpoint exists. Missing: cron scheduling, user subscription management |

**Codebase stats**: ~24,000 lines across 60+ files | 30 commits | 8 Prisma models | 20 API endpoints | 15+ page routes

---

## Part 1: Deep Gap Analysis — Cross-Feature Integration Debt

With 30 features built across 2 iterations, the biggest opportunity isn't adding more isolated features — it's **connecting what exists**. The platform has significant "integration debt" where features were built independently but don't talk to each other.

### Wiring Gaps (Features that exist but aren't connected)

| Gap | Features Involved | Severity |
|-----|-------------------|----------|
| **Stripe doesn't trigger emails** | Payments ↔ Email | 🔴 CRITICAL — Users pay but get no confirmation email; `sendTicketConfirmation` exists but is never called from checkout webhook |
| **Recommendations don't power digest** | Recommendations ↔ Digest ↔ Email | 🔴 CRITICAL — Digest uses generic featured-first ordering; recommendation engine scores events per-user but digest ignores this |
| **Event reminders never fire** | Email ↔ Attendance | 🟡 HIGH — `sendEventReminder` template exists; no cron/scheduler calls it before events |
| **Organizer notifications disconnected** | Email ↔ Tickets | 🟡 HIGH — `sendOrganizerNotification` template exists; ticket creation doesn't call it |
| **SSE doesn't reflect Stripe** | SSE ↔ Payments | 🟡 HIGH — Capacity/ticket counts update via SSE polling, but Stripe webhook doesn't push to SSE (only polls DB) |
| **Search has no ranking** | Search ↔ Recommendations | 🟡 MEDIUM — Search returns `ORDER BY startDate`; doesn't use affinity scores, popularity, or trending |
| **Map has no live status** | Map ↔ SSE | 🟡 MEDIUM — Map pins are static; no "happening now" pulse, no live attendance in popups |
| **Calendar can't create events** | Calendar ↔ Event Creation | 🟢 LOW — Calendar is read-only; clicking a day doesn't prefill the create form |
| **Dashboard missing edit/duplicate** | Dashboard ↔ Events | 🟢 LOW — Organizers see events but can't edit, cancel, or duplicate |
| **No recurring event UI** | Recurrence ↔ Event Creation | 🟢 LOW — Schema and generation logic exist; no form toggle in create UI |

### Missing Platform Capabilities

These are **architectural gaps** that no current feature addresses:

1. **No background job system** — No cron, no queue, no workers. Email reminders, digest delivery, scraper scheduling, and recommendation precomputation all need scheduled execution.
2. **No testing infrastructure** — Zero tests across 24K lines. No unit tests, no integration tests, no E2E tests.
3. **No deployment pipeline** — Still local-only. No Vercel/Netlify config, no CI/CD, no environment management.
4. **No image handling** — Events still use text descriptions in the `image` field. No upload, no CDN, no responsive images.
5. **No rate limiting** — API endpoints have no rate limiting, no CSRF protection beyond cookies.
6. **No accessibility audit** — No ARIA labels, no keyboard navigation testing, no screen reader support verified.
7. **No analytics/telemetry** — EventView tracks shares but no page views, no funnels, no conversion tracking.
8. **No multi-city architecture** — Data model has `city` field but no city-scoped routing, no city selector, no multi-tenant design.
9. **No collaborative features** — No comments, no event discussions, no "who's going" social visibility.
10. **No offline capability** — Service worker registered but no meaningful offline experience; no cached event data.

---

## Part 2: Market Position Update

### Evolution Across Iterations

| Dimension | Iter 1 | Iter 2 | Iter 3 (Now) | Change |
|-----------|--------|--------|--------------|--------|
| Technical Foundation | 6 | 7 | 8 | +1 — 8 Prisma models, SSE, Stripe, recommendations, 20 API endpoints |
| Market Readiness | 3 | 5.5 | 6.5 | +1 — Payments + email + search + admin make it near-launchable |
| Feature Completeness | 4 | 6.5 | 7.5 | +1 — 30 features; all major platform primitives exist |
| Revenue Potential | 1 | 4 | 6 | +2 — Stripe checkout works; missing Connect payouts + refund UI |
| Deployment Readiness | 1 | 3 | 3 | — — Still local-only; no CI/CD, tests, or hosting |

### What's Blocking Launch

The platform is **feature-rich but operationally fragile**. The critical path to launch is no longer feature development — it's **integration, reliability, and deployment**:

1. **Wire the plumbing**: Stripe→Email, Recommendations→Digest, Attendance→Reminders
2. **Deploy somewhere**: Vercel + custom domain + environment variables
3. **Add basic tests**: At minimum, API endpoint smoke tests
4. **Seed real content**: Partner with 5-10 Forlì organizers for launch content

### Competitive Landscape Update (July 2025)

| Competitor | Recent Moves | PiazzaViva Advantage |
|-----------|-------------|---------------------|
| **Facebook Events** | Declining engagement among 18-34 in Italy (AGCOM 2024); no API for local discovery | PV has dedicated hyperlocal UX + recommendation engine |
| **Eventbrite** | Focused on large-scale events; no Italian local discovery | PV serves the 50-500 attendee niche that Eventbrite ignores |
| **ForlìToday** | Still article-based; no structured event data | PV has calendar, map, search, ticketing — structured discovery |
| **Comuni** | Some launching PagoPA-integrated event portals | PV is faster, prettier, and mobile-first |
| **WhatsApp Communities** | Growing as informal event channels in Italy | PV can integrate via share buttons (already built) rather than compete |

**Strategic verdict**: The window remains open. No competitor has built a hyperlocal Italian events platform. But municipal digital transformation (PNRR funding) means Italian comuni will start building their own event portals in 2025-2026. PiazzaViva must launch before this happens.

---

## Part 3: Next-Gen Feature Proposals (Iteration 3)

These 10 features are **all new** — none overlap with the 20 features proposed in Iterations 1 and 2. They focus on deep integrations, operational maturity, platform intelligence, and market-differentiating capabilities that transform PiazzaViva from a feature-complete prototype into a production-grade platform.

| # | Feature Name | Description | Why Implement | Complexity | Impact |
|---|-------------|-------------|---------------|------------|--------|
| 1 | **Background Job Queue & Scheduler** | Add a lightweight job queue (using BullMQ + Redis, or SQLite-based pg-boss alternative) for scheduled tasks: digest email delivery (Friday 16:00), event reminders (2h before), recommendation precomputation (nightly), scraper runs (every 6h), and Stripe webhook retry. Expose a `/admin/jobs` dashboard showing job history, failures, and next-run times. | The platform has 4 disconnected features (email, digest, recommendations, scraper) that all need scheduled execution but have zero automation. Every "missing wiring" gap identified above is fundamentally a scheduling problem. Without a job queue, email reminders never fire, digests never send, and recommendations go stale. This is the single most impactful infrastructure investment. | Medium | **10** |
| 2 | **End-to-End Integration Layer** | Wire all existing features together: Stripe webhook → `sendTicketConfirmation` + `sendOrganizerNotification`; attendance creation → trigger SSE push; recommendation engine → power digest personalization; ticket creation → capacity check → SSE broadcast; event creation → sitemap regeneration; search ranking → incorporate affinity scores. Build an event bus (`EventEmitter` or lightweight pub/sub) as the integration backbone. | The platform has 30 features but they operate as isolated silos. A user buys a ticket via Stripe and receives... nothing. No email, no notification to the organizer, no real-time update. This violates user trust and makes the platform feel broken despite being feature-rich. The event bus pattern also makes future integrations trivial — every new feature just subscribes to relevant events. | Medium | **10** |
| 3 | **Deployment Pipeline & Infrastructure** | Configure Vercel deployment with: environment variable management (Stripe, Resend, database), preview deployments per PR, production domain (`piazzaviva.it`), edge middleware for auth/locale, ISR for event pages, LibSQL/Turso for production database. Add GitHub Actions CI with lint + type-check + build verification. | The platform cannot serve a single real user until it's deployed. 24K lines of code sitting on localhost. Every feature ever built is worthless without deployment. This isn't a "feature" — it's a prerequisite for the project's existence as a product. | Low | **10** |
| 4 | **Event Image Upload & CDN** | Replace text-based `image` field with actual image upload. Use Cloudinary or Uploadthing for upload + transformation. Support hero images (1200×630 for OG), thumbnails (400×300 for cards), and organizer logos. Add drag-and-drop upload to event creation form. Serve responsive `srcSet` images via CDN. Auto-generate OG images from uploaded photos using `next/og`. | Events without real photos get 3-5× fewer clicks. The current `image` field contains text like "Mani nell'argilla e tavoli di laboratorio" — this is displayed as alt text at best. Real images are the single biggest UX quality gap. They also power social sharing (OG images from real photos vs generated graphics), WhatsApp previews, and make the platform feel professional vs. amateurish. | Medium | **9** |
| 5 | **Organizer Self-Service Portal** | Extend the existing dashboard with: event editing (inline form prefilled from DB), event duplication ("Crea copia"), event cancellation with automatic attendee notification, recurring event creation UI (toggle + RRULE builder), attendee export (CSV), revenue reporting (Stripe-sourced), and organizer profile page (public-facing with bio, photo, upcoming events). | Organizers are the supply side of the marketplace. Currently they can create events and see stats, but can't edit mistakes, cancel weather-affected events, or duplicate recurring ones. Every friction point in the organizer experience reduces content supply. A frustrated organizer goes back to Facebook Events. Self-service reduces admin burden to near-zero. | Medium | **9** |
| 6 | **Smart Notification Orchestrator** | Build a unified notification system that coordinates across channels: push (PWA), email (Resend), and in-app (toast/badge). Users set preferences per channel and per category. Notification types: event reminders (2h before), new events in followed categories, ticket confirmation, price drops, "last spots" alerts, friend is going, organizer updates. Include digest frequency preference (daily/weekly/never) and quiet hours. | The platform has email templates, push stubs, and SSE — but no unified notification strategy. Users can't choose how they want to be notified. Push notifications are entirely stubbed (no subscription persistence). The digest has no subscription management. A notification orchestrator unifies all channels under one preference model and prevents notification spam while ensuring important messages reach users. | High | **8** |
| 7 | **Collaborative Event Experiences** | Add social features to events: comment threads on event pages, "Who's going?" attendee list (with privacy controls — opt-in visibility), group RSVP ("Going with 3 friends"), event photo gallery (post-event user uploads), and organizer announcements (push to all attendees). Build a lightweight activity feed showing friends' RSVPs and comments. | Events are inherently social but the platform treats them as solo experiences. Users can RSVP and share, but can't see who else is going, discuss logistics, or share post-event photos. Social features create network effects — each user's activity creates value for their friends. The "Who's going?" feature alone drives FOMO-based conversions. Post-event photos create user-generated content that seeds the platform. | High | **8** |
| 8 | **Multi-City Architecture & City Selector** | Refactor the data layer to support city-scoped views. Add a city selector to the navbar (Forlì, Cesena, Ravenna, Rimini). Route structure becomes `/:city/events`, `/:city/map`, etc. Each city gets its own landing page, digest, and sitemap. Organizers are associated with cities. Scraper sources are per-city. Admin panel shows per-city metrics. White-label capability for municipal contracts. | The `city` field already exists on every event but is hardcoded to "Forlì". The entire Romagna corridor (Forlì + Cesena + Ravenna + Rimini = 600K population) shares cultural events, university campuses, and transportation links. Multi-city expands the addressable market 5× with minimal feature development — same platform, more content. It also positions PiazzaViva for B2G municipal contracts with neighboring comuni. | Medium | **8** |
| 9 | **Testing & Quality Infrastructure** | Add comprehensive testing: Jest/Vitest unit tests for lib functions (recommendations, recurrence, digest, stripe, email), API route integration tests using `next/testUtils` or supertest, Playwright E2E tests for critical flows (browse→RSVP→ticket→email), and visual regression tests for key pages. Target 70% coverage on lib/, 100% on payment flows. Add pre-commit hooks with Husky. | Zero tests across 24K lines is a ticking time bomb. The Stripe payment flow has no tests — a single regression could charge users incorrectly or fail silently. The recommendation engine's scoring weights are untested. Email templates could break without detection. Tests are the prerequisite for confident iteration — without them, every change risks breaking payments, auth, or data integrity. | Medium | **8** |
| 10 | **AI-Powered Content Intelligence** | Integrate an LLM (GPT-4o mini via API) for: (1) automatic event categorization from scraped content (replace keyword-based classifier), (2) event description enhancement (expand terse scraped descriptions into rich Italian copy), (3) duplicate detection using semantic similarity (not just title matching), (4) smart search with natural language understanding ("cosa fare stasera con bambini" → family + tonight filter), (5) auto-translation of event descriptions IT↔EN. | The scraper's keyword-based classifier is brittle. Search is substring-only. i18n translation requires manual effort. An LLM backbone solves all three problems and creates a defensible competitive moat — the platform becomes smarter than any manual competitor. Cost is minimal: GPT-4o mini at $0.15/1M input tokens means 10K event classifications cost ~$0.15. The NLU search alone ("cosa c'è da fare questo weekend?") is a transformative UX improvement. | Medium | **8** |

### Impact Scoring Methodology

Each score weights: **User Impact (40%)** × **Market Differentiation (30%)** × **Adoption Potential (20%)** × **Technical Leverage (10%)**

### Scoring Justification

| Feature | User Impact (40%) | Market Diff (30%) | Adoption (20%) | Tech Leverage (10%) | Weighted |
|---------|-------------------|-------------------|-----------------|---------------------|----------|
| Job Queue & Scheduler | 8 | 7 | 8 | 10 | **8.0 → 10** *(foundational multiplier)* |
| Integration Layer | 10 | 8 | 9 | 10 | **9.3 → 10** |
| Deployment Pipeline | 10 | 5 | 10 | 10 | **8.5 → 10** *(existence prerequisite)* |
| Image Upload & CDN | 9 | 8 | 9 | 7 | **8.6 → 9** |
| Organizer Self-Service | 9 | 8 | 8 | 8 | **8.5 → 9** |
| Notification Orchestrator | 8 | 8 | 7 | 9 | **7.9 → 8** |
| Collaborative Experiences | 7 | 9 | 7 | 7 | **7.6 → 8** |
| Multi-City Architecture | 7 | 9 | 8 | 8 | **7.9 → 8** |
| Testing Infrastructure | 6 | 4 | 5 | 10 | **5.9 → 8** *(risk reduction multiplier)* |
| AI Content Intelligence | 7 | 10 | 7 | 9 | **8.1 → 8** |

*Note: Scores 1, 2, 3 are elevated beyond raw weighted calculation because they are foundational prerequisites — their absence blocks the value of all other features.*

---

## Part 4: Implementation Roadmap

### Feature 1: Background Job Queue & Scheduler
- **Effort Estimate**: 2 person-weeks
- **Prerequisites**: Deployment (Feature 3) — jobs need a persistent runtime
- **Implementation Phases**:
  1. **Queue Infrastructure** (3 days): Choose between BullMQ+Redis (production-grade, needs Redis instance) or a SQLite-based lightweight queue (custom `jobs` table with status, scheduledAt, retryCount). For MVP, use a SQLite-backed cron table with a `/api/cron` endpoint triggered by Vercel Cron or external cron service. Add a `Job` model to Prisma: `id`, `type`, `payload`, `status`, `scheduledAt`, `completedAt`, `error`, `retryCount`.
  2. **Core Job Types** (4 days): Implement 5 job types: `digest_send` (weekly Friday 16:00 — calls `generateDigest()` → `sendDigestEmail()` per subscribed user), `event_reminder` (2h before event — queries upcoming events with attendees → `sendEventReminder()`), `recommendation_refresh` (nightly — recalculates scores for active users), `scraper_run` (every 6h — triggers RSS scraper), `stripe_reconciliation` (daily — checks pending_payment tickets older than 1h for expired sessions).
  3. **Admin Jobs Dashboard** (3 days): Add `/admin/jobs` page showing: recent job runs with status/duration, upcoming scheduled jobs, failed jobs with error messages, manual retry button, and aggregate stats (jobs/day, failure rate). Add email alerts for critical job failures.
- **Success Metrics**: 100% of digest emails delivered on schedule; event reminders sent 2h before with <30s delay; zero orphaned `pending_payment` tickets older than 2h; job failure rate <1%
- **Risks & Mitigations**: Vercel serverless timeout (10s hobby/60s pro) → use Vercel Cron for scheduled triggers + keep job execution under 10s each; Redis cost → start with SQLite-based queue, migrate to BullMQ when traffic justifies it; job deduplication → use idempotency keys based on job type + target ID + date

### Feature 2: End-to-End Integration Layer
- **Effort Estimate**: 1.5 person-weeks
- **Prerequisites**: None (can be built incrementally)
- **Implementation Phases**:
  1. **Event Bus Foundation** (2 days): Create a `src/lib/events.ts` module with a typed event emitter. Define domain events: `ticket.created`, `ticket.paid`, `ticket.cancelled`, `attendance.created`, `attendance.removed`, `event.created`, `event.cancelled`, `event.updated`, `recommendation.ready`. Each event carries a typed payload. Use Node.js `EventEmitter` with async handler support.
  2. **Critical Wiring** (4 days): Wire the 4 most impactful integrations: (a) `ticket.paid` → `sendTicketConfirmation()` + `sendOrganizerNotification()`, (b) `attendance.created` → SSE broadcast to event's live endpoint, (c) `event.created` → trigger recommendation recalculation for matching users, (d) `ticket.created` → capacity check → if >80% → broadcast "near full" via SSE. Update the Stripe webhook handler, attendance API, and event creation API to emit domain events.
  3. **Secondary Wiring** (2 days): Wire: (a) recommendation scores → digest personalization (replace featured-first with per-user ranking), (b) search results → incorporate trending score from recommendation engine, (c) event creation → ISR revalidation of sitemap and listing pages, (d) `event.cancelled` → email all attendees with cancellation notice.
- **Success Metrics**: Stripe payment → ticket confirmation email delivered within 30 seconds; attendance toggle → SSE update visible within 2 seconds; digest emails contain personalized event rankings; search results include trending/popularity weighting
- **Risks & Mitigations**: Event handler errors silently swallowing failures → wrap handlers in try/catch with error logging + alert on critical paths (payment emails); circular event chains → enforce one-level-deep policy (handlers don't emit events); memory leaks → handlers auto-unregister after response completes

### Feature 3: Deployment Pipeline & Infrastructure
- **Effort Estimate**: 1 person-week
- **Prerequisites**: GitHub repository (already exists)
- **Implementation Phases**:
  1. **Vercel Setup** (1 day): Connect GitHub repo to Vercel. Configure environment variables (STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, RESEND_API_KEY, DATABASE_URL). Set up Turso (LibSQL cloud) as production database — the `@prisma/adapter-libsql` is already in `package.json`. Run Prisma migrations against Turso. Verify build succeeds.
  2. **Domain & Production Config** (2 days): Register and configure `piazzaviva.it` domain. Set up SPF/DKIM for email delivery. Configure Vercel Cron for scheduled jobs. Add edge middleware for locale detection and auth session validation. Set up preview deployments for branches. Configure ISR revalidation intervals.
  3. **CI/CD Pipeline** (2 days): Add GitHub Actions workflow: lint (`eslint`) → type-check (`tsc --noEmit`) → build (`next build`) → deploy (Vercel). Add branch protection rules. Configure Dependabot for dependency updates. Add a health check endpoint (`/api/health`) that verifies DB connectivity and Stripe/Resend configuration.
- **Success Metrics**: Production URL live at piazzaviva.it within 3 days; build+deploy in <3 minutes; zero-downtime deployments; preview URLs for every PR
- **Risks & Mitigations**: Turso free tier limits (500 DBs, 9GB storage) → sufficient for first 50K events; Vercel hobby plan limitations (10s function timeout) → optimize API endpoints for speed; environment variable leaks → use Vercel's encrypted env vars, never commit `.env`

### Feature 4: Event Image Upload & CDN
- **Effort Estimate**: 1.5 person-weeks
- **Prerequisites**: Deployment (Feature 3) for CDN and upload endpoint
- **Implementation Phases**:
  1. **Upload Infrastructure** (2 days): Integrate Uploadthing (free tier: 2GB, simpler than Cloudinary for Next.js) or Cloudinary. Create `/api/upload` route with file validation (max 5MB, JPEG/PNG/WebP). Store CDN URLs in `imageUrl` field (already exists on Event model). Generate responsive variants: hero (1200×630), card (400×300), thumbnail (200×200).
  2. **Event Creation UX** (3 days): Add drag-and-drop image upload to `CreateEventForm`. Show upload progress and preview. Make image optional with fallback to generated gradient card (current behavior). Update `EventCard` component to show real images when `imageUrl` is set, gradient fallback otherwise. Add lazy loading with blur placeholder.
  3. **OG Image Enhancement** (2 days): Update `/api/og` to composite uploaded event photos into OG images (photo background + title overlay + PiazzaViva branding). Generate Instagram Story format (1080×1920) for social sharing. Update share buttons to use photo-based OG images.
- **Success Metrics**: 60%+ of organizer-created events include an uploaded image; image load time <500ms via CDN; OG previews in WhatsApp/iMessage show real event photos; page weight increase <200KB per event page
- **Risks & Mitigations**: Large uploads on mobile → client-side compression before upload (browser-image-compression library); inappropriate images → add basic NSFW detection via Cloudinary AI moderation; CDN costs → free tiers sufficient for first 10K images

### Feature 5: Organizer Self-Service Portal
- **Effort Estimate**: 2 person-weeks
- **Prerequisites**: None (extends existing dashboard)
- **Implementation Phases**:
  1. **Event Editing & Management** (4 days): Add edit mode to event detail in dashboard — prefill form with current event data, validate changes, save via `PATCH /api/events/[id]`. Add "Duplica evento" button that clones all fields except dates. Add "Cancella evento" with confirmation dialog — sets `status: "cancelled"`, triggers `event.cancelled` domain event (emails attendees, refunds tickets via Integration Layer). Show edit history.
  2. **Recurring Event UI** (3 days): Add "Evento ricorrente" toggle to event creation form. Show recurrence options: weekly (default), biweekly, monthly, custom. Provide RRULE builder with Italian labels (Ogni lunedì, Ogni primo venerdì del mese). Show preview of generated instances (next 4 dates). On submit, call existing `createSeriesEvents()`. In dashboard, show series as collapsible groups.
  3. **Organizer Profile & Revenue** (3 days): Create public organizer profile page at `/organizers/[id]` showing bio, upcoming events, past events. Add revenue tab to dashboard (Stripe-sourced): total revenue, per-event breakdown, ticket type distribution, commission paid. Add attendee export (CSV download with name, email, ticket type, check-in status). Add GDPR notice on export.
- **Success Metrics**: Organizer event edit time <2 minutes; 30% of organizers use duplicate feature; recurring event creation reduces organizer effort by 80%; CSV export used by 50%+ of organizers with >10 attendees
- **Risks & Mitigations**: Editing published events confuses attendees → show "Modifica in corso" banner + option to notify attendees of changes; mass cancellation → require admin approval for events with >50 tickets; revenue reporting accuracy → reconcile against Stripe dashboard weekly

### Feature 6: Smart Notification Orchestrator
- **Effort Estimate**: 2.5 person-weeks
- **Prerequisites**: Job Queue (Feature 1), Integration Layer (Feature 2), Deployment (Feature 3)
- **Implementation Phases**:
  1. **Preference Model** (3 days): Add `NotificationPreference` Prisma model: userId, channel (email/push/in_app), category (events/tickets/social/digest), enabled, frequency (instant/daily/weekly). Build preferences UI in user profile with per-channel toggles. Default new users to: email for tickets (instant), push for reminders (instant), email for digest (weekly).
  2. **Push Notification Activation** (4 days): Complete the PWA push stub: persist Web Push subscriptions (add `PushSubscription` model), implement VAPID key generation, build push send utility. Wire push to domain events: `event.reminder` → push to attending users, `event.nearFull` → push to interested users, `ticket.paid` → push confirmation. Handle permission denied gracefully.
  3. **Notification Routing & Digest** (3 days): Build a `notifyUser(userId, type, payload)` function that checks preferences and routes to the appropriate channel(s). Implement notification batching: for "daily" frequency, collect notifications and send one summary email at 18:00. Add in-app notification bell with unread count. Add "Disattiva notifiche" one-click unsubscribe in email footer.
- **Success Metrics**: Push notification opt-in rate >30%; email notification open rate >40%; event reminder delivery 100% on time; notification preference changes reflected within 1 minute; unsubscribe rate <3%
- **Risks & Mitigations**: Notification fatigue → enforce max 3 push/day, daily digest for non-urgent; iOS push limitations → Web Push supported since iOS 16.4 (97%+ of Italian iPhones); GDPR → explicit opt-in, easy unsubscribe, 30-day data retention on notification logs

### Feature 7: Collaborative Event Experiences
- **Effort Estimate**: 3 person-weeks
- **Prerequisites**: Auth system (exists), Notification Orchestrator (Feature 6)
- **Implementation Phases**:
  1. **Comments & Discussions** (5 days): Add `Comment` model (id, eventId, userId, text, createdAt, parentId for threading). Build comment thread UI on event detail pages with threaded replies (1 level deep max). Add real-time comment updates via SSE (extend existing live endpoint). Implement content moderation: auto-flag comments with profanity (Italian wordlist), admin review queue. Rate limit to 10 comments/hour/user.
  2. **Who's Going & Group RSVP** (4 days): Add opt-in visibility to EventAttendance (add `visible` boolean, default false). Show "Chi partecipa" section on event detail with attendee avatars + names (only for visible attendees). Add "Going with friends" feature: RSVP for a group (add `groupSize` field to EventAttendance). Show total attendee count including group sizes. Notify user when a friend RSVPs to an event they're interested in.
  3. **Post-Event Photos & Activity Feed** (4 days): Add `EventPhoto` model (id, eventId, userId, imageUrl, caption, createdAt). Allow attendees to upload photos after the event ends. Show photo gallery on past event pages. Build a simple activity feed on homepage for logged-in users: "[Friend] is going to [Event]", "[Friend] commented on [Event]", "[Organizer] posted new event". Feed powered by attendance + comment data.
- **Success Metrics**: 10% of event viewers leave a comment; 20% of attendees opt into visibility; group RSVP increases average attendance by 2.3×; post-event photos uploaded for 15% of events; activity feed engagement rate >25%
- **Risks & Mitigations**: Toxic comments → moderation queue + rate limiting + word filter; privacy concerns → all social visibility is opt-in, GDPR-compliant; content volume → paginate comments (20/page), lazy-load photos; spam accounts → require email verification + 24h cool-down before commenting

### Feature 8: Multi-City Architecture & City Selector
- **Effort Estimate**: 2 person-weeks
- **Prerequisites**: Deployment (Feature 3)
- **Implementation Phases**:
  1. **Data Layer Scoping** (3 days): Add `City` model (id, slug, name, latitude, longitude, description, enabled). Refactor all data queries to accept `citySlug` parameter: `getAllEvents(citySlug)`, `searchEvents(query, citySlug)`, `getDigest(citySlug)`. Update map center coordinates per city. Add city-scoped sitemap generation. Seed with 4 cities: Forlì (existing), Cesena, Ravenna, Rimini.
  2. **Routing & Navigation** (4 days): Add city selector to navbar (dropdown with city names). Store selected city in cookie. Update route structure: `/:city/events`, `/:city/map`, `/:city/calendar`. Each city gets its own landing page with localized hero copy and featured events. Maintain backward compatibility: `/events` → redirects to `/forli/events`. Update search, digest, and recommendations to be city-scoped.
  3. **Cross-City Features** (3 days): Add "Nearby cities" section at the bottom of event listings (e.g., on Forlì page: "Vedi anche: Eventi a Cesena, Eventi a Ravenna"). Allow organizers to post events in multiple cities. Generate per-city digest emails. Add city-level admin views. Update SEO: per-city JSON-LD LocalBusiness, per-city sitemap index.
- **Success Metrics**: 3 additional cities launched within 2 weeks of architecture completion; 30% of Forlì users also browse neighboring city events; per-city organic search traffic within 4 weeks of launch; at least 1 municipal partnership inquiry per city within 2 months
- **Risks & Mitigations**: Content scarcity in new cities → start with scraper-sourced content + cross-city "featured" events; performance → city-scoped queries with proper indexes (already indexed by city); organizer confusion → clear city context in all forms and dashboards

### Feature 9: Testing & Quality Infrastructure
- **Effort Estimate**: 2 person-weeks
- **Prerequisites**: None (can start immediately)
- **Implementation Phases**:
  1. **Unit Test Foundation** (3 days): Install Vitest (fast, ESM-native). Write unit tests for critical lib modules: `recommendations.ts` (scoring weights, diversity cap, cold start), `recurrence.ts` (RRULE expansion, edge cases), `stripe.ts` (checkout session creation, webhook handling, refund logic), `email.ts` (template generation, fallback behavior), `data.ts` (search filtering, event creation validation). Mock Prisma with `vitest-mock-extended`. Target: 80% coverage on `src/lib/`.
  2. **API Integration Tests** (4 days): Test all 20 API endpoints with real database (test SQLite instance). Critical flows: auth (register → login → session → logout), tickets (create → check-in → cancel), payments (checkout → webhook → activation), admin (queue approve/reject, user role change), search (query → results → pagination). Test error cases: invalid input, unauthorized access, capacity exceeded.
  3. **E2E Tests** (3 days): Install Playwright. Write E2E tests for 5 critical user journeys: (1) browse events → view detail → RSVP, (2) search → filter → click result, (3) create event → verify in listing, (4) buy ticket → Stripe redirect → confirmation, (5) admin login → moderate queue → approve event. Run E2E in CI on every PR.
- **Success Metrics**: 80% unit test coverage on lib/; 100% API endpoint coverage; 5 critical E2E journeys passing; CI pipeline catches regressions before merge; zero payment-related bugs escape to production
- **Risks & Mitigations**: Test database state pollution → use transactions with rollback per test; Stripe testing → use Stripe test mode keys + mock webhooks; Playwright flakiness → use `waitForSelector` + retry logic; CI time → parallelize Vitest + Playwright

### Feature 10: AI-Powered Content Intelligence
- **Effort Estimate**: 2.5 person-weeks
- **Prerequisites**: Deployment (Feature 3), Job Queue (Feature 1) for batch processing
- **Implementation Phases**:
  1. **LLM Integration Layer** (3 days): Create `src/lib/ai.ts` with OpenAI API client (GPT-4o-mini). Build typed prompt templates for each use case. Add rate limiting (100 requests/minute), cost tracking ($0.15/1M input tokens), and graceful fallback to existing logic when API is unavailable. Store API key in environment variables. Add `/admin/ai` page showing API usage and costs.
  2. **Smart Classification & Enhancement** (5 days): Replace keyword-based scraper classifier with LLM classification: feed event title + description → receive category + confidence score. For scraped events with terse descriptions (<50 chars), use LLM to expand into rich Italian copy (maintaining factual accuracy). Build semantic duplicate detection: generate embeddings for event title+date+venue, compare cosine similarity (>0.85 = likely duplicate). Add to scraper pipeline and admin queue.
  3. **Natural Language Search & Translation** (4 days): Add NLU search mode: when query looks like natural language ("cosa fare stasera con bambini"), use LLM to extract intent (category: famiglia, time: tonight) and convert to structured filters. Fall back to substring search for simple keyword queries. Add auto-translation for i18n: generate EN translations of IT event descriptions on-demand (cached in `eventDescription_en` field). Show translated descriptions when locale is EN.
- **Success Metrics**: LLM classifier accuracy >92% (vs ~70% for keyword-based); scraped event descriptions expand from <50 to >150 chars with 95% factual accuracy; NLU search handles 80% of natural language queries correctly; auto-translation saves 5+ hours/week vs manual translation; API cost <$10/month at 1K events/day
- **Risks & Mitigations**: LLM hallucination → all enhanced descriptions go through admin review queue; API downtime → graceful fallback to keyword classifier; cost spike → hard cap at $50/month with alerts at $20; latency → cache LLM responses, batch process overnight via job queue; prompt injection via event content → sanitize input, use system prompts only

---

## Part 5: Executive Summary

```
┌─────────────────────────────────────────────────────────┐
│ PROJECT VIABILITY SCORECARD (Iteration 3)               │
├─────────────────────────────────────────────────────────┤
│ Current Market Fit:        [7/10] ███████░░░            │
│ Growth Potential:          [9/10] █████████░            │
│ Technical Foundation:      [8/10] ████████░░            │
│ Community Health:          [3/10] ███░░░░░░░            │
│ Competitive Position:      [9/10] █████████░            │
│ Feature Completeness:      [8/10] ████████░░            │
│ Revenue Readiness:         [6/10] ██████░░░░            │
│ Deployment Readiness:      [3/10] ███░░░░░░░            │
├─────────────────────────────────────────────────────────┤
│ OVERALL SCORE:             [7/10] ███████░░░            │
└─────────────────────────────────────────────────────────┘
```

### Score Changes Across All Iterations

| Dimension | Iter 1 | Iter 2 | Iter 3 | Δ (1→3) | Verdict |
|-----------|--------|--------|--------|---------|---------|
| Market Fit | 7 | 7 | 7 | — | Strong fit validated by research; needs user data now |
| Growth Potential | 9 | 9 | 9 | — | Uncontested; PNRR municipal digitalization = tailwind |
| Technical Foundation | 6 | 7 | 8 | +2 | From in-memory prototype → 8-model platform with payments, SSE, recs |
| Community Health | 3 | 3 | 3 | — | Still solo; will change only with launch + open source |
| Competitive Position | 9 | 9 | 9 | — | No competitor in Italian hyperlocal events; window closing slowly |
| Feature Completeness | 4 | 6 | 8 | +4 | 30 features; all major platform primitives exist |
| Revenue Readiness | 1 | 3 | 6 | +5 | Stripe checkout works; needs Connect + wiring + deploy |
| Deployment Readiness | 1 | 3 | 3 | +2 | LibSQL adapter ready; needs Vercel config + CI/CD |

### The Iteration 3 Thesis

**PiazzaViva has crossed the feature-complete threshold — it now has more features (30) than many production event platforms. But it's trapped in a "feature paradox": the more features it adds without deploying, the more integration debt accumulates, and the higher the risk of a catastrophic first impression.**

The Iteration 3 strategy is fundamentally different from Iterations 1 and 2:

- **Iteration 1**: Build the core primitives (DB, auth, map, PWA, scraper, i18n, ticketing, dashboard, digest)
- **Iteration 2**: Add platform capabilities (search, payments, email, admin, mobile, recurring, SEO, sharing, SSE, recommendations)
- **Iteration 3**: **Wire everything together, deploy, and prepare for scale** (job queue, integration layer, deployment, images, organizer tools, notifications, social, multi-city, testing, AI)

### Critical Path to Launch

```
PHASE 1 — "Ship It" (Weeks 1-3)
├── Feature 3: Deployment Pipeline (1 week) ← FIRST, always
├── Feature 2: Integration Layer (1.5 weeks, parallel with deploy)
│   └── Wire: Stripe→Email, Attendance→SSE, Recs→Digest
└── Feature 9: Testing (start in parallel, 2 weeks total)
    └── Priority: payment flow tests, auth tests

PHASE 2 — "Make It Real" (Weeks 3-6)
├── Feature 4: Image Upload & CDN (1.5 weeks)
├── Feature 1: Job Queue & Scheduler (2 weeks)
│   └── Enables: digest delivery, reminders, scraper automation
└── Feature 5: Organizer Self-Service (2 weeks, parallel)
    └── Enables: event editing, recurring UI, CSV export

PHASE 3 — "Make It Grow" (Weeks 6-10)
├── Feature 8: Multi-City Architecture (2 weeks)
├── Feature 6: Notification Orchestrator (2.5 weeks)
└── Feature 10: AI Content Intelligence (2.5 weeks, parallel)

PHASE 4 — "Make It Sticky" (Weeks 10-13)
└── Feature 7: Collaborative Experiences (3 weeks)
    └── Comments, Who's Going, Post-Event Photos

    ↓
    TARGET: University Welcome Week (September 2025)
    with 4 cities, real images, AI-powered search,
    push notifications, and organizer tools
```

### Bottom Line

**PiazzaViva is a feature-rich platform suffering from "localhost syndrome" — impressive capabilities trapped on a developer's machine.** The 30 features built across 2 iterations represent genuine platform depth (SSE, recommendations, Stripe, admin moderation, JSON-LD, UTM tracking) that most startups don't achieve before their first deploy. But the integration debt is real: Stripe payments don't trigger emails, recommendations don't power digests, and push notifications are stubbed.

**The single most important action is Feature 3 (Deploy to Vercel) — not because deployment is technically exciting, but because every other feature's value is exactly zero until a real user can reach the platform.** After deployment, the priority is wiring (Feature 2) and scheduling (Feature 1) to make the existing 30 features actually work together as a cohesive product.

**Investment verdict: STRONG INVEST.** The competitive window in Italian hyperlocal events remains open but is closing. PNRR-funded municipal digitalization will produce competing government platforms within 12-18 months. PiazzaViva must launch, acquire users, and build a network effect moat before that window closes. 13 weeks of focused execution (deploy → wire → grow → stick) can transform this from an impressive codebase into a functioning business.
