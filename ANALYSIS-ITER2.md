# PiazzaViva — Iteration 2: Next-Gen Feature Planning

> **Date**: July 2025
> **Repository**: `forli/piazza-viva`
> **Iteration**: 2 (builds on 17 committed features)
> **Analyst**: Automated deep-dive

---

## Iteration 1 Recap — What's Already Built

Before proposing new features, here's the verified maturity of everything implemented since the first analysis:

| # | Feature | Commits | Maturity | Notes |
|---|---------|---------|----------|-------|
| 1 | Prisma + SQLite Database | `7a9f333` | ✅ COMPLETE | 6 models (User, Session, Event, EventAttendance, Ticket, ScrapedSource) with proper indexes and relations |
| 2 | Session Auth + Profiles | `4770a4b`, `2dc6050` | ✅ COMPLETE | PBKDF2 password hashing, httpOnly cookie sessions, roles (user/organizer/admin), profile with interests/bio |
| 3 | Interactive Leaflet Map | `1434bdb` | ⚡ PARTIAL | Category-filtered pins with popups, CDN-loaded Leaflet. Missing: clustering, geolocation ("near me"), geocoding |
| 4 | PWA + Push Notifications | `ed6d76d` | ⚡ PARTIAL | manifest.json, service worker with caching, push handler stub. Missing: actual push subscription persistence, FCM integration |
| 5 | OG Image Generation | `778f4a9` | ✅ COMPLETE | Dynamic `next/og` route at `/api/og` with event-specific social cards |
| 6 | RSS Event Scraping | `620e6da` | ⚡ PARTIAL | RSS adapter with keyword-based category classifier, dedup, draft ingestion. Missing: web/API/Facebook scrapers, admin curation queue |
| 7 | i18n (IT/EN) | `361c0aa` | ⚡ PARTIAL | Cookie/header-based locale detection, nested-key `t()` function, JSON message files. Missing: URL-based routing (`/en/`), hreflang tags, incomplete UI string coverage |
| 8 | Ticketing + RSVP | `81555f9` | ⚡ PARTIAL | QR code generation, capacity checks, student discounts, check-in, cancel. Missing: payment integration (Stripe/Satispay), refund workflow, visual QR rendering |
| 9 | Organizer Dashboard | `7145e22` | ⚡ PARTIAL | Dashboard shell, stat cards, event list with status, analytics page with category distribution + ticket breakdown. Missing: event edit/duplicate/cancel, series management, attendee export |
| 10 | Smart Digest Engine | `1d7cba4` | ✅ COMPLETE | Tonight/Weekend/This Week sections, featured-first ranking, time-aware titles, API endpoint at `/api/digest` |
| 11 | Monthly Calendar | `50d10e4` | ✅ COMPLETE | Full grid with Italian locale, events per day |
| 12 | Event CRUD + Listing | `2cabb21` | ✅ COMPLETE | Create form with validation, filterable listing, detail pages with related events |
| 13 | Landing + Marketing | `4b88372` | ✅ COMPLETE | Hero section, category showcase, digest integration, CTA sections |
| 14 | Types + Data Layer | `2a19772` | ✅ COMPLETE | EventRecord, CategoryMeta, formatting helpers, Prisma-backed queries |
| 15 | Going/Interested | `81555f9` | ✅ COMPLETE | Persistent attendance toggle via EventAttendance model, counts on events |
| 16 | Language Switcher | `361c0aa` | ✅ COMPLETE | Cookie-based locale switching in footer |
| 17 | User Menu + Auth UI | `4770a4b` | ✅ COMPLETE | Login/register pages, user menu in navbar, auth-protected routes |

**Codebase stats**: ~3,500 lines across 40+ files | 17 commits | 6 Prisma models | 11 API endpoints | 12 page routes

---

## Part 1: Gap Analysis — Where the Platform Falls Short

Based on deep codebase inspection, these are the critical gaps and missed integration opportunities:

### Cross-Feature Integration Gaps

| Gap | Features Involved | Impact |
|-----|-------------------|--------|
| **Digest has no distribution** | Digest ↔ Notifications | Digest generates great content but has no email/WhatsApp/push delivery channel |
| **Map has no event details** | Map ↔ Events | Map popups link to event pages but don't show attendance counts, ticket availability, or pricing inline |
| **Scraped events are orphaned** | Scraper ↔ Dashboard | No admin UI to review/approve draft scraped events — they sit in DB as `status: "draft"` forever |
| **Push notifications are a stub** | PWA ↔ Auth | Notification API accepts subscribe/unsubscribe but doesn't persist subscriptions or send actual pushes |
| **No search anywhere** | All features | No full-text search across events — users can only filter by category and time period |
| **Calendar is read-only** | Calendar ↔ Attendance | Calendar shows events but can't RSVP, buy tickets, or mark attendance from the calendar view |
| **i18n is partial** | i18n ↔ All UI | The `t()` function exists but most page components still use hardcoded Italian strings |
| **Dashboard has no event editing** | Dashboard ↔ Events | Organizers can see their events but can't edit, cancel, or duplicate them |
| **Tickets have no visual QR** | Tickets ↔ User | QR code is a string (`PV-...`) but no QR image is rendered — users can't scan it |
| **No mobile navigation** | Layout ↔ All | Desktop nav is `hidden md:flex` — mobile users have no hamburger menu or bottom nav |

### Missing Foundational Capabilities

1. **No real-time anything** — no WebSockets, no SSE, no live updates
2. **No social graph** — users can't follow organizers, share events, or see friends' attendance
3. **No content moderation** — any logged-in user can create events with no review pipeline
4. **No analytics tracking** — no page view counts, no event impression tracking, no conversion funnels
5. **No email system** — no transactional emails (ticket confirmations, reminders, digest delivery)
6. **No admin panel** — no way to manage users, moderate content, or configure the platform
7. **No structured data/SEO** — no JSON-LD, no schema.org Event markup, no sitemap

---

## Part 2: Market Position Update

### What Changed Since Iteration 1

The platform evolved from a **beautiful prototype with in-memory data** to a **functional event platform with real persistence, auth, and transactional features**. This changes the competitive calculus:

| Dimension | Iter 1 Score | Iter 2 Score | Change |
|-----------|-------------|-------------|--------|
| Technical Foundation | 6/10 | 7.5/10 | +1.5 — real database, auth, ticketing framework |
| Market Readiness | 3/10 | 5.5/10 | +2.5 — auth + tickets + dashboard = usable product |
| Feature Completeness | 4/10 | 6.5/10 | +2.5 — 17 features covering core event lifecycle |
| Revenue Potential | 1/10 | 4/10 | +3.0 — ticketing exists (minus payments) |
| Deployment Readiness | 1/10 | 3/10 | +2.0 — still no CI/CD, tests, or hosting config |

### Remaining Barriers to First Paying Customer

1. **No payment integration** — tickets are free-only; can't charge money
2. **No email delivery** — ticket confirmation, event reminders don't exist
3. **No deployment** — still local-only; no production URL
4. **No content moderation** — open event creation is a spam/abuse risk
5. **No mobile UX** — missing mobile nav makes the app unusable on phones

---

## Part 3: Next-Gen Feature Proposals (Iteration 2)

These 10 features are **all new** — none overlap with the 10 features proposed in Iteration 1. They focus on cross-feature integration, platform maturity, and higher-level capabilities that build on the existing 17-feature foundation.

| # | Feature Name | Description | Why Implement | Complexity | Impact |
|---|-------------|-------------|---------------|------------|--------|
| 1 | **Full-Text Event Search** | Add a search bar with instant results powered by SQLite FTS5 or client-side fuzzy matching. Search across title, description, venue, organizer. Show typeahead suggestions with category badges and date chips. Support URL query params (`/events?q=jazz`) for shareable searches. | The #1 missing UX primitive. Users currently can only browse by category — there's no way to find "jazz" or "Piazza Saffi" events. Every event platform competitor has search. Without it, users with specific intent bounce. | Low | **10** |
| 2 | **Stripe Payment Integration** | Connect the existing ticketing system to Stripe Checkout for paid events. Add a `stripePaymentId` field to the Ticket model. Implement webhook handler for payment confirmation, automatic ticket activation, and refund processing. Include Satispay as an alternative for Italian users. | The existing ticketing system (`createTicket`, `checkInTicket`, capacity checks, student discounts) is feature-complete except for money. Adding Stripe is the single shortest path to revenue. Without it, PiazzaViva cannot monetize and the "Ricavi totali" dashboard metric will always show €0.00. | Medium | **10** |
| 3 | **Transactional Email System** | Integrate Resend or Postmark for email delivery. Send: ticket confirmation with QR code image, event reminders (2h before), weekly digest delivery, organizer notifications (new RSVP/ticket sale), and password reset. Build responsive Italian email templates using React Email. | Email is the missing link between 4 existing features: tickets need confirmations, digest needs delivery, attendance needs reminders, auth needs password reset. Without email, tickets feel unreliable (no proof of purchase), the digest engine produces content nobody receives, and there's no re-engagement channel. | Medium | **9** |
| 4 | **Admin Panel & Content Moderation** | Build `/admin` section with: user management (role assignment, ban), scraped event curation queue (approve/reject drafts), event moderation (flag/hide inappropriate content), platform statistics, and scraper source management UI. Restrict to `role: "admin"`. | The scraper produces draft events with no review path. Any authenticated user can create events with no oversight. As the platform scales past the solo-developer stage, content moderation becomes existential — one spam event or offensive listing could poison trust with the Comune partnership. | Medium | **9** |
| 5 | **Mobile-First Bottom Navigation** | Replace the hidden desktop nav with a responsive mobile bottom tab bar (Eventi, Mappa, Calendario, Crea, Profilo) using a sticky `<nav>` with icons. Add hamburger menu for secondary pages on mobile. Implement swipe gestures for calendar month navigation and event card carousel. | The current layout has `hidden md:flex` on the nav — mobile users literally cannot navigate. Given that 70%+ of Italian internet traffic is mobile (AGCOM data), the app is functionally broken for the majority of target users. This is the highest-impact UX fix available. | Low | **9** |
| 6 | **Event Series & Recurring Events** | Add a `seriesId` field to the Event model. Enable organizers to create recurring events (weekly, monthly, custom) with a single form submission that generates individual event instances. Support series-level editing (update all future instances). Show series context on event detail pages ("Parte di: Mercato del Mercoledì — ogni mercoledì"). | Forlì's most valuable events are recurring: Mercato Ambulante (weekly), Cinema all'Aperto (weekly in summer), Aperitivo in Piazza (monthly). Currently, organizers must create each instance manually. Recurring events also dramatically increase content volume — one series definition generates 12-52 events/year automatically. | Medium | **8** |
| 7 | **Structured Data & SEO Engine** | Add JSON-LD `Event` schema.org markup to every event detail page. Generate a dynamic XML sitemap. Add canonical URLs, hreflang tags for IT/EN, and proper meta descriptions. Implement `robots.txt` and verify with Google Search Console. Add breadcrumb structured data. | PiazzaViva aims to be THE search result for "eventi Forlì" — but currently has zero SEO infrastructure. No structured data means Google can't show rich event cards in search results. No sitemap means pages aren't discoverable. The Comune di Forlì events page returns 410 errors, creating a massive SEO vacuum that PiazzaViva should fill. | Low | **8** |
| 8 | **Social Sharing & Viral Loops** | Add native share buttons (Web Share API with fallback) to event detail pages, digest sections, and ticket confirmations. Generate shareable event links with UTM tracking. Create a "I'm going to [Event]!" social card that users can share to Instagram Stories/WhatsApp. Track referral sources and show organizers which channels drive tickets. | Events are inherently social — people share plans with friends. Currently there's no share functionality anywhere. The digest engine produces curated content but has no distribution. Adding share capabilities creates a zero-cost viral acquisition channel. WhatsApp sharing alone could drive 2-3x user growth in the Italian market where WhatsApp penetration is 85%+. | Medium | **8** |
| 9 | **Real-Time Event Updates via SSE** | Implement Server-Sent Events for live attendance counter updates, ticket availability changes, and event status changes (cancelled/sold out). Show a "🔴 Live" badge on events happening now. Push real-time scraper ingestion notifications to the admin panel. Add a "happening now" filter to the event listing and map. | The platform currently has zero real-time capabilities — attendance counts are stale until page refresh. For events with limited capacity (concerts, workshops), showing real-time ticket availability creates urgency ("Solo 3 posti rimasti!") that drives conversions. The "happening now" signal is uniquely valuable for a hyperlocal platform — users walking through Forlì want to know what's live right now. | Medium | **7** |
| 10 | **Personalized Recommendation Engine** | Build a recommendation system using the existing user `interests` field + attendance history + category affinity scoring. Show "Consigliati per te" on the homepage for logged-in users. Rank events by: (1) category match to interests, (2) attendance history similarity, (3) geographic proximity, (4) social proof (friends going), (5) trending score. Power the digest with personalized selections instead of generic featured-first ordering. | The `interests` field on the User model and the `EventAttendance` data already exist but are unused for personalization. Currently, all users see the same homepage and digest. Personalization transforms a broadcast platform into a personal discovery engine. It also makes the digest email dramatically more engaging — "events picked for you" vs "events happening this week" has 2-3x higher click-through rates. | High | **7** |

### Impact Scoring Methodology

Each score weights: **User Impact (40%)** × **Market Differentiation (30%)** × **Adoption Potential (20%)** × **Technical Leverage (10%)**

### Scoring Justification for Top Features

| Feature | User Impact (40%) | Market Diff (30%) | Adoption (20%) | Tech Leverage (10%) | Weighted |
|---------|-------------------|-------------------|-----------------|---------------------|----------|
| Search | 10 | 8 | 10 | 10 | **9.4 → 10** |
| Stripe Payments | 10 | 9 | 9 | 10 | **9.5 → 10** |
| Transactional Email | 9 | 7 | 9 | 10 | **8.6 → 9** |
| Admin Panel | 7 | 8 | 8 | 10 | **7.9 → 9** |
| Mobile Bottom Nav | 10 | 6 | 10 | 8 | **8.6 → 9** |
| Recurring Events | 8 | 9 | 7 | 8 | **8.1 → 8** |
| SEO Engine | 7 | 9 | 8 | 8 | **7.9 → 8** |
| Social Sharing | 8 | 7 | 9 | 7 | **7.9 → 8** |
| Real-Time SSE | 7 | 8 | 6 | 7 | **7.1 → 7** |
| Recommendations | 8 | 8 | 6 | 7 | **7.4 → 7** |

---

## Part 4: Implementation Roadmap

### Feature 1: Full-Text Event Search
- **Effort Estimate**: 1 person-week
- **Prerequisites**: None — works with existing Prisma + SQLite
- **Implementation Phases**:
  1. **Search Backend** (2 days): Add a `GET /api/events/search?q=` endpoint. Use Prisma `contains` for basic search, or add SQLite FTS5 virtual table via raw query for ranked results. Index `title`, `description`, `venue`, `organizer` fields.
  2. **Search UI** (2 days): Add search bar to the events listing page header and the navbar. Build typeahead dropdown with debounced input (300ms). Show results with category badge, date, and venue. Support keyboard navigation (arrow keys + Enter).
  3. **Search Integration** (1 day): Make search results shareable via URL (`/events?q=jazz`). Add "No results" state with category suggestions. Log search queries for analytics (most-searched terms inform content strategy).
- **Success Metrics**: Search used by 30%+ of active users; average search-to-click rate > 50%; top 10 search queries inform scraper targeting
- **Risks & Mitigations**: SQLite FTS5 requires raw SQL vs Prisma abstraction → use `prisma.$queryRaw` for FTS queries; Italian stemming → use `unicode61` tokenizer with `remove_diacritics=2`

### Feature 2: Stripe Payment Integration
- **Effort Estimate**: 2 person-weeks
- **Prerequisites**: Stripe account with Italian entity, deployed to HTTPS (Stripe requires it for webhooks)
- **Implementation Phases**:
  1. **Stripe Setup** (2 days): Install `stripe` package. Create checkout session for paid events. Add `stripePaymentId` and `stripeSessionId` fields to the Ticket model. Set up webhook endpoint at `/api/webhooks/stripe`.
  2. **Checkout Flow** (4 days): Modify `ticket-form.tsx` to redirect to Stripe Checkout for paid events (free events keep current flow). Handle `checkout.session.completed` webhook to activate tickets. Build success/cancel return pages. Add receipt generation.
  3. **Organizer Payouts** (3 days): Implement Stripe Connect for organizer payouts (each organizer gets a connected account). Add payout dashboard to organizer analytics. Configure platform fee (5-8% commission). Handle Italian VAT requirements.
- **Success Metrics**: First paid ticket sold within 1 week of deploy; payment success rate > 95%; organizer payout within 7 business days; platform commission generating measurable revenue
- **Risks & Mitigations**: PSD2/SCA compliance → Stripe handles this automatically; Italian VAT → consult commercialista; Satispay → defer to Phase 2, start Stripe-only; chargeback fraud → implement per-event purchase limits

### Feature 3: Transactional Email System
- **Effort Estimate**: 1.5 person-weeks
- **Prerequisites**: Deployed with custom domain (for SPF/DKIM), email service account
- **Implementation Phases**:
  1. **Email Infrastructure** (2 days): Set up Resend account (3K free emails/month). Install `resend` + `@react-email/components`. Configure SPF/DKIM for `@piazzaviva.it` domain. Create base email layout template with PiazzaViva branding.
  2. **Ticket Emails** (3 days): Send confirmation email on ticket creation with: event details, QR code image (generate via `qrcode` library as inline PNG), calendar attachment (.ics file), and cancellation link. Send reminder email 2 hours before event.
  3. **Digest & Notification Emails** (3 days): Connect the existing `generateDigest()` output to a weekly email template. Send Friday afternoon "Questo Weekend" email to subscribed users. Notify organizers on new ticket sales. Add email preferences to user profile.
- **Success Metrics**: Email delivery rate > 98%; ticket confirmation delivered within 30 seconds; digest email open rate > 35%; unsubscribe rate < 2%
- **Risks & Mitigations**: Deliverability → use Resend (excellent Italian IP reputation); email volume → Resend free tier sufficient for first 1K users; GDPR → add explicit opt-in checkbox during registration; spam filters → avoid promotional language in transactional emails

### Feature 4: Admin Panel & Content Moderation
- **Effort Estimate**: 2 person-weeks
- **Prerequisites**: Auth system with admin role (already exists)
- **Implementation Phases**:
  1. **Admin Shell** (2 days): Create `/admin` layout with sidebar navigation (Users, Events, Scraped Queue, Sources, Stats). Add admin role check middleware. Build user management page (list, search, role assignment, ban).
  2. **Curation Queue** (4 days): Build a queue page showing all `status: "draft"` + `source: "scraped"` events. Add approve (→ published), reject (→ delete), and edit actions. Show source attribution and classification confidence. Add bulk approve/reject for batch processing.
  3. **Platform Moderation** (3 days): Add "Report event" button to event detail pages. Build reported events queue in admin panel. Add event hide/unpublish action. Create platform statistics dashboard (total users, events/week, tickets/day, revenue).
- **Success Metrics**: Scraped event review time < 5 minutes/day; reported events addressed within 24h; zero spam events visible to public; admin can onboard new organizers in < 2 minutes
- **Risks & Mitigations**: Admin abuse → log all admin actions with timestamps; overloaded admin → add auto-approve rules for trusted scraper sources; solo-admin bottleneck → allow organizer role to self-moderate their own events

### Feature 5: Mobile-First Bottom Navigation
- **Effort Estimate**: 0.5 person-weeks
- **Prerequisites**: None
- **Implementation Phases**:
  1. **Bottom Tab Bar** (1.5 days): Create a `<BottomNav>` component with 5 tabs: Home (🏠), Events (📅), Map (🗺️), Create (+), Profile (👤). Use Lucide icons. Show `md:hidden` (visible only on mobile). Highlight active tab. Add safe-area-inset-bottom padding for notched phones.
  2. **Desktop Nav Fix** (1 day): Keep existing horizontal nav for `md:` and above. Add hamburger menu for tablet edge case. Ensure dashboard pages have their own sidebar nav (already exists via `DashboardShell`).
  3. **Touch Enhancements** (0.5 days): Add haptic feedback on tab press (Vibration API). Increase touch targets to 44px minimum. Add pull-to-refresh on event listing page.
- **Success Metrics**: Mobile bounce rate drops 40%+; mobile session duration increases 2x; all pages reachable within 2 taps from any screen
- **Risks & Mitigations**: Bottom nav overlaps content → add `pb-20` spacer to main content area; conflicts with PWA standalone mode → test in standalone display mode

### Feature 6: Event Series & Recurring Events
- **Effort Estimate**: 2 person-weeks
- **Prerequisites**: Dashboard event editing (can be built in parallel)
- **Implementation Phases**:
  1. **Schema Extension** (2 days): Add `seriesId`, `seriesName`, `recurrenceRule` (iCal RRULE format) fields to the Event model. Create a `generateSeriesInstances()` utility that expands an RRULE into individual Event records with linked `seriesId`.
  2. **Creation Flow** (4 days): Add "Evento ricorrente" toggle to the event creation form. Show recurrence options (weekly, biweekly, monthly, custom). Generate preview of upcoming instances. On submit, create all instances with shared `seriesId`.
  3. **Series Management** (3 days): In dashboard, show series as grouped entries. Add "Edit all future instances" and "Edit this instance only" options. Show series context on event detail pages ("Ogni mercoledì · Prossimo: 16 luglio"). Add series cancellation (cancel all future instances).
- **Success Metrics**: 20% of organizer-created events are part of a series; recurring event content volume increases 3x; organizer time-to-publish for weekly events drops from 10min to 2min
- **Risks & Mitigations**: RRULE complexity → use `rrule` npm package for parsing; unbounded series → cap at 52 instances per generation; timezone handling → store all dates in UTC with Italy/Rome display conversion

### Feature 7: Structured Data & SEO Engine
- **Effort Estimate**: 1 person-week
- **Prerequisites**: Deployed to production with stable URLs
- **Implementation Phases**:
  1. **JSON-LD & Meta Tags** (2 days): Add `Event` schema.org JSON-LD to event detail pages (name, startDate, location, offers, organizer, image). Add `BreadcrumbList` structured data. Enhance `<head>` metadata with proper descriptions, canonical URLs.
  2. **Sitemap & Indexing** (2 days): Generate dynamic XML sitemap at `/sitemap.xml` listing all published events, category pages, and calendar pages. Add `robots.txt`. Configure `hreflang` for IT/EN alternate pages. Set up Google Search Console.
  3. **Rich Results Optimization** (1 day): Add `EventStatus` (scheduled/cancelled/postponed) to structured data. Include `offers` with ticket pricing. Add `performer` for music events. Test with Google Rich Results Test tool.
- **Success Metrics**: 100% of event pages pass Google Rich Results validation; events appear as rich cards in Google search within 4 weeks; organic traffic from "eventi Forlì" search queries > 500/month within 3 months
- **Risks & Mitigations**: Stale sitemap → regenerate on event create/update via ISR; duplicate content (IT/EN) → proper hreflang implementation; Google indexing delay → submit sitemap manually + use IndexNow API

### Feature 8: Social Sharing & Viral Loops
- **Effort Estimate**: 1.5 person-weeks
- **Prerequisites**: OG image generation (already exists), deployed with public URLs
- **Implementation Phases**:
  1. **Share UI** (2 days): Add Web Share API button to event detail pages (with fallback copy-link for desktop). Include WhatsApp, Telegram, and Instagram deep links. Add share button to digest section and ticket confirmation.
  2. **UTM & Referral Tracking** (3 days): Generate shareable URLs with UTM parameters (`?utm_source=whatsapp&utm_medium=share&utm_campaign=event_123`). Track referral sources in a new `EventView` model (eventId, source, timestamp). Show organizers which channels drive the most traffic/tickets.
  3. **Social Cards** (2 days): Create a "I'm going!" share card using the OG image generator — personalized with user name + event details. Generate Instagram Story-sized image (1080×1920) via a new API route. Add "Share your plans" CTA after RSVP/ticket purchase.
- **Success Metrics**: 15%+ of event page visitors use share; WhatsApp shares generate 3+ clicks each on average; referral traffic accounts for 20%+ of new user acquisition; organizers can see top referral sources in dashboard
- **Risks & Mitigations**: Web Share API browser support → graceful fallback to copy-link; UTM tracking GDPR → anonymize after 30 days; Instagram Story API limitations → generate downloadable image instead

### Feature 9: Real-Time Event Updates via SSE
- **Effort Estimate**: 1.5 person-weeks
- **Prerequisites**: Deployed (SSE requires persistent connections)
- **Implementation Phases**:
  1. **SSE Infrastructure** (3 days): Create `/api/events/[id]/live` SSE endpoint. Broadcast attendance count changes, ticket availability updates, and event status changes. Implement connection management with heartbeat.
  2. **Live UI Components** (3 days): Add animated attendance counter that updates in real-time on event detail pages. Show "🔴 In corso" badge on events happening right now. Add "Ultimi X posti!" urgency indicator when capacity is near-full (>80%). Add "Happening Now" filter to events listing.
  3. **Map Integration** (1 day): Pulse animation on map pins for events happening now. Show live attendance numbers in map popups. Auto-highlight "in corso" events on map view.
- **Success Metrics**: Real-time counter updates visible within 2 seconds; "happening now" filter used by 10%+ of map viewers; capacity urgency indicator increases ticket conversion by 15%+
- **Risks & Mitigations**: SSE connection limits on serverless (Vercel) → use Vercel's streaming response support or fallback to polling; memory leaks → implement proper connection cleanup; battery drain on mobile → lazy-connect only when event detail page is visible

### Feature 10: Personalized Recommendation Engine
- **Effort Estimate**: 2.5 person-weeks
- **Prerequisites**: Sufficient user data (attendance history, interests)
- **Implementation Phases**:
  1. **Affinity Scoring** (4 days): Build a `calculateUserAffinity(userId, eventId)` function that scores events based on: category match to `user.interests` (40%), attendance history similarity (30%), geographic proximity to past attended events (15%), social proof — friends going (10%), recency/trending (5%). Store precomputed scores in a `Recommendation` table.
  2. **Personalized Feed** (4 days): Show "Consigliati per te" section on homepage for logged-in users (replacing generic featured events). Rank event listing by affinity score when user is authenticated. Add "Because you liked [Category]" explanation labels. Fall back to popularity-based ranking for anonymous users.
  3. **Digest Personalization** (3 days): Replace generic featured-first digest ordering with personalized event selection per user. Generate individualized digest emails with "Scelti per te" section. Track recommendation click-through rates to improve scoring weights.
- **Success Metrics**: Personalized recommendations have 2x higher click-through than generic; digest email engagement increases 30%; recommendation diversity score > 0.6 (no category echo chamber); users with personalization enabled attend 40% more events
- **Risks & Mitigations**: Cold start problem → fall back to popularity for new users; filter bubble → enforce category diversity (no more than 40% of recommendations from same category); data sparsity → start with simple interest-based scoring, add collaborative filtering later

---

## Part 5: Executive Summary

```
┌─────────────────────────────────────────────────────────┐
│ PROJECT VIABILITY SCORECARD (Iteration 2)               │
├─────────────────────────────────────────────────────────┤
│ Current Market Fit:        [7/10] ███████░░░            │
│ Growth Potential:          [9/10] █████████░            │
│ Technical Foundation:      [7/10] ███████░░░            │
│ Community Health:          [3/10] ███░░░░░░░            │
│ Competitive Position:      [9/10] █████████░            │
│ Feature Completeness:      [6/10] ██████░░░░            │
│ Revenue Readiness:         [3/10] ███░░░░░░░            │
├─────────────────────────────────────────────────────────┤
│ OVERALL SCORE:             [7/10] ███████░░░            │
└─────────────────────────────────────────────────────────┘
```

### Score Changes from Iteration 1

| Dimension | Iter 1 | Iter 2 | Δ | Why |
|-----------|--------|--------|---|-----|
| Market Fit | 7 | 7 | — | Substantial technical progress but no user validation yet (still local-only) |
| Growth Potential | 9 | 9 | — | Unchanged — the market gap remains uncontested |
| Technical Foundation | 6 | 7 | +1 | Real database, auth, and partial ticketing elevate from "prototype" to "early product" |
| Community Health | 3 | 3 | — | Still solo developer, no deployment, no external users |
| Competitive Position | 9 | 9 | — | No competitor has emerged; Comune website still broken |
| Feature Completeness | NEW | 6 | — | 17 features built, but several are partial (payments, notifications, moderation) |
| Revenue Readiness | NEW | 3 | — | Ticketing exists but can't process payments; no revenue path without Stripe |

### Bottom Line

**PiazzaViva has built an impressively comprehensive feature set in 17 commits — but the platform is stuck in a "technically functional, commercially blocked" state.** The ticketing system has capacity checks and student discounts but can't charge money. The digest engine generates curated content but can't deliver it. The scraper ingests events but no one can approve them. The app looks beautiful on desktop but is literally unnavigable on mobile.

**The single most critical path to launch is a 4-feature sprint:**

```
Week 1:   Feature 5 — Mobile Bottom Nav (0.5 weeks) + Feature 1 — Search (1 week)
Week 2:   Feature 7 — SEO Engine (1 week) — parallel with deploy to Vercel
Week 3-4: Feature 2 — Stripe Payments (2 weeks)
Week 4-5: Feature 3 — Email System (1.5 weeks)
          ↓
          SOFT LAUNCH: Platform can take money, send confirmations, be found on Google
          ↓
Week 6:   Feature 4 — Admin Panel (for content moderation before scaling)
Week 7:   Feature 8 — Social Sharing (viral growth engine)
Week 8:   Feature 6 — Recurring Events (content volume multiplier)
          ↓
          FULL LAUNCH at University Welcome Week (September 2025)
```

**Investment verdict**: The platform's competitive moat (hyperlocal Italian events, no viable competitor, broken Comune website) remains intact and uncontested. The technical foundation is solid. The blocking issue is the "last mile" to revenue: Stripe + email + mobile nav + deploy. These are 5-6 person-weeks of work to unlock the first paying customer. **Invest.**
