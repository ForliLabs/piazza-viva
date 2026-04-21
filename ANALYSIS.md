# PiazzaViva — Repository Analysis & Next-Gen Feature Planning

> **Date**: June 2025
> **Repository**: `forli/piazza-viva`
> **Analyst**: Automated deep-dive

---

## Part 1: Core Feature Extraction

### Primary Purpose

PiazzaViva solves the **fragmented event discovery problem** in Forlì, Italy — a city of 117K residents where cultural events, festivals, exhibitions, and university activities are scattered across broken municipal websites (returning 410 errors), Facebook pages, Instagram stories, and WhatsApp groups. It unifies all local happenings into a single, beautifully designed web application.

### Core Features (Currently Implemented)

| # | Feature | Status | Description |
|---|---------|--------|-------------|
| 1 | **Event Discovery Feed** | ✅ Built | Filterable event listing by category (8 types: Cultura, Musica, Cibo, Sport, Università, Famiglia, Tradizione, Socialità) and time period (Oggi, Settimana, Mese) |
| 2 | **Event Detail Pages** | ✅ Built | Rich detail pages with venue info, schedule formatting, organizer details, category badges, gradient visual cards, and coordinate-based map placeholder |
| 3 | **Monthly Calendar View** | ✅ Built | Full calendar grid with Italian locale, events per day, sidebar with monthly highlights |
| 4 | **Event Creation Form** | ✅ Built | Client-side validated form with title, description, category, datetime, venue, address, price — submits via REST API |
| 5 | **REST API** | ✅ Built | `GET /api/events` (with category/date filters), `GET /api/events/:id`, `POST /api/events` (with server-side validation) |
| 6 | **Social Interaction Stubs** | ✅ Stub | "Partecipo" / "Mi interessa" buttons (client-side state only, no persistence) |
| 7 | **Related Events** | ✅ Built | Same-category recommendations with cross-category fallback on event detail pages |

### Technical Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Framework** | Next.js (App Router) | 16.2.6 |
| **Language** | TypeScript | 5.x |
| **UI** | React | 19.2.4 |
| **Styling** | Tailwind CSS | 4.x |
| **CSS Utilities** | clsx + tailwind-merge (via `cn()`) | Latest |
| **Icons** | Lucide React | 1.14.0 |
| **UI Patterns** | Class Variance Authority (CVA) | 0.7.1 |
| **ORM (declared)** | Prisma | 7.8.0 |
| **Database (declared)** | SQLite (via Prisma schema) | — |
| **Database (actual)** | In-memory store (`InMemoryStore<T>`) | Custom |
| **Fonts** | Geist + Geist Mono (next/font) | — |

#### Architectural Patterns
- **App Router** with async Server Components (`async function Home()`)
- **Static generation** via `generateStaticParams()` for event detail pages
- **In-memory data layer** with seed data (14 curated Forlì events)
- **Server/Client boundary**: `"use client"` only for interactive components (`CreateEventForm`, `EventActions`)
- **Italian-first UI**: All copy, labels, dates, and validation messages in Italian (`lang="it"`)
- **Warm color palette**: Background `#fffaf5`, rose-700 accents, generous border-radius (`rounded-[28px]` to `rounded-[40px]`)

### Target Users

| Segment | Size | Current Fit |
|---------|------|-------------|
| **Forlì residents** (15-64 age group) | ~70,000 | Primary — event discovery feed |
| **University students** (UniBo Forlì campus) | 6,000-8,000 | Strong — university category, career day, hackathon events |
| **Tourists** | 110,000 annual arrivals | Weak — no multilingual support, no tourist-specific features |
| **Event organizers** | 50-100 in Forlì | Moderate — creation form exists but no organizer accounts |

### Unique Differentiators

1. **Hyperlocal depth**: 14 seed events with real Forlì venues (Piazza Saffi, Musei San Domenico, Rocca di Ravaldino, Fabbrica delle Candele) and actual coordinates
2. **Italian-native UX**: Not a translated English app — every string, date format, and cultural reference is authentically Italian
3. **Beautiful editorial design**: Magazine-quality cards with category gradients, generous whitespace, warm tones — feels premium for a local platform
4. **Zero-friction event creation**: No login required to browse; simple form to submit events
5. **Dual consumption modes**: Grid feed for browsing + calendar view for planning

---

## Part 2: Market Potential Analysis

### Market Size

| Level | Market | Estimate |
|-------|--------|----------|
| **SOM Year 1** | 10K active users in Forlì, 200 events/month | €72K ticketing revenue potential |
| **SOM Year 2** | 40K users across Romagna corridor (Forlì + Cesena + Ravenna + Rimini) | €300K |
| **SAM** | 50 Italian mid-sized cities × same model | €15M |
| **TAM** | Italian events market | €4B+ |

### Competitive Landscape

| Competitor | Category | Key Strength | Key Weakness | PiazzaViva Advantage |
|-----------|----------|-------------|-------------|---------------------|
| **Facebook Events** | Social | Ubiquitous social graph | Algorithm buries events; younger users leaving | Dedicated + curated; no algorithmic filtering |
| **Eventbrite** | Ticketing | Industry standard for ticketing | Zero local discovery; English-first; impersonal | Italian-native; discovery-first; community feel |
| **Dice** | Music | Excellent music/nightlife UX | Only music; absent in small Italian cities | All 8 event categories; hyperlocal presence |
| **ForlìToday** | Local news | Established local audience | News articles, not structured events; no ticketing | Structured calendar; filterable; interactive |
| **Comune di Forlì website** | Government | Official source | Returns 410 errors on event pages | Actually works; modern UX; mobile-friendly |

**Strategic Gap**: There is **no dedicated events app for Italian mid-sized cities**. The opportunity is uncontested.

### Current Traction

| Metric | Status |
|--------|--------|
| **Repository visibility** | Private/pre-launch — part of a 10-idea portfolio |
| **Code maturity** | MVP/prototype — ~2,300 lines across 20 files |
| **Data layer** | In-memory only (not production-ready) |
| **Authentication** | None |
| **Deployment** | Not deployed (no CI/CD, no hosting config) |
| **Tests** | None |
| **Contributors** | Solo developer |

### Adoption Barriers

1. **No persistent database**: Events vanish on server restart (in-memory store)
2. **No authentication**: Can't track users, save preferences, or verify organizers
3. **No real images**: Events use text descriptions instead of photos (`image: "Mani nell'argilla e tavoli di laboratorio"`)
4. **No push notifications or PWA support**: Can't re-engage users
5. **No SEO/social sharing optimization**: No Open Graph tags, no structured data
6. **No mobile navigation**: Desktop nav hidden on mobile with no hamburger menu
7. **Italian-only**: Excludes international students and tourists

### Growth Opportunities

1. **University welcome week** (September): Captive audience of 6K+ new students needing local orientation
2. **Municipal partnership**: City council explicitly identified lack of *"un progetto coerente di produzione culturali digitali"*
3. **Musei San Domenico**: 100K visitors/year with no modern ticketing solution
4. **Romagna corridor expansion**: Same product template for Cesena, Ravenna, Rimini (600K combined population)
5. **B2G contracts**: Provide the Comune a functioning events calendar to replace their broken one

---

## Part 3: Next-Gen Feature Proposals

| # | Feature Name | Description | Why Implement | Complexity | Impact |
|---|-------------|-------------|---------------|------------|--------|
| 1 | **Persistent Database Migration** | Replace `InMemoryStore` with Prisma + PostgreSQL. Migrate the existing Prisma schema (currently only `User`) to include `Event`, `Category`, `Venue`, and `Organizer` models. Enable real CRUD persistence across server restarts. | Foundation for every other feature — without persistence, nothing else matters. The Prisma dependency is already installed; the schema just needs expanding. | Medium | **10** |
| 2 | **Authentication & User Profiles** | Add authentication via NextAuth.js with Google/Apple social login + email magic links. Create user profiles with interests, saved events, and attendance history. Later add SPID integration for civic features. | Enables personalization, social features, organizer verification, and analytics. Required for ticketing, "Going/Interested" persistence, and any B2G contract. | High | **9** |
| 3 | **Interactive Map View** | Add a Leaflet/MapLibre GL JS map page showing all events as pins on an OpenStreetMap base layer. Click pins to see event previews. Filter by category/date directly on the map. Leverage the existing lat/lng data on every event. | The coordinate data already exists on every event — this is low-hanging UX gold. "What's happening near me?" is the most natural discovery mode for locals and tourists alike. | Medium | **9** |
| 4 | **PWA + Push Notifications** | Add a `manifest.json`, service worker, and Firebase Cloud Messaging integration. Enable "Add to Home Screen" on mobile. Send push notifications for saved event reminders and new events matching user interests. | Transforms the web app into an app-like experience without App Store friction. Push notifications are the #1 re-engagement mechanism for event platforms. Critical for the "never miss an event" promise. | Medium | **9** |
| 5 | **Event Image Upload & Gallery** | Replace the text-only `image` field with actual image upload (via Cloudinary or S3). Support hero images for events, organizer logos, and post-event photo galleries. Generate OG images dynamically for social sharing. | Events without photos get 3-5× fewer clicks. The current `image` field contains text descriptions like "Runner al tramonto nel parco" — converting these to real imagery will dramatically improve engagement and shareability. | Medium | **8** |
| 6 | **Event Scraping Pipeline** | Build automated scrapers for ForlìToday, Comune di Forlì RSS feeds, Facebook events API, and university announcement feeds. Use a cron job to ingest, deduplicate, and categorize events. Optionally use LLM for structured extraction from unstructured HTML. | Content is king — the platform's value is proportional to event completeness. Manual entry doesn't scale. Becoming the most comprehensive Forlì events source creates an unassailable moat. | High | **8** |
| 7 | **Multilingual Support (IT/EN)** | Add `next-intl` or similar i18n framework with Italian (default) and English language support. Translate all UI chrome while keeping event content in original language. Support URL-based locale switching (`/en/events`). | The 6K+ university students include many Erasmus/international students. 110K annual tourists also benefit. English support doubles the addressable user base overnight. | Medium | **7** |
| 8 | **Ticketing & RSVP System** | Implement free RSVP and paid ticketing with QR code generation, check-in scanning, attendee management, and payment integration (Stripe + Satispay). Include student discount logic and group ticket support. | Primary monetization mechanism (5-8% commission). Solves a real pain point: "Cara Forlì" festival just received €52K funding but has no dedicated ticketing. Transforms PiazzaViva from informational to transactional. | High | **7** |
| 9 | **Organizer Dashboard** | Build a dedicated dashboard for event organizers with analytics (views, RSVPs, ticket sales, demographics), event management (edit/cancel/duplicate), multi-event series, and audience communication tools. | Organizer satisfaction drives content supply. Without a dashboard, organizers have no reason to prefer PiazzaViva over a Facebook event. Analytics data becomes a selling point for B2G municipal contracts. | High | **7** |
| 10 | **"Stasera / Questo Weekend" Smart Digest** | Auto-generate a curated "Tonight" and "This Weekend" digest combining trending events, weather context, and personalized recommendations. Deliver via in-app homepage takeover, email newsletter, and WhatsApp broadcast link. | Solves the most common user query: "What should I do tonight?" Drives recurring engagement. The weekly email/WhatsApp digest becomes a viral distribution channel — each share brings new users. | Medium | **7** |

### Impact Scoring Methodology

Each score weights: **User Impact (40%)** × **Market Differentiation (30%)** × **Adoption Potential (20%)** × **Technical Leverage (10%)**

---

## Part 4: Implementation Roadmap

### Feature 1: Persistent Database Migration
- **Effort Estimate**: 1.5 person-weeks
- **Prerequisites**: PostgreSQL instance (Neon/Supabase free tier), Prisma already installed
- **Implementation Phases**:
  1. **Schema Design** (2 days): Expand `prisma/schema.prisma` with `Event`, `Category`, `Venue`, `Organizer` models. Add indexes on `startDate`, `category`, `city`. Run `prisma migrate dev`.
  2. **Data Layer Swap** (2 days): Replace `InMemoryStore` calls in `data.ts` with Prisma Client queries. Maintain the same API surface (`getAllEvents`, `getEventById`, `createEvent`, etc.).
  3. **Seed Migration** (1 day): Convert `seedEvents` array to a Prisma seed script. Add `prisma db seed` to dev workflow. Test all pages with real database.
- **Success Metrics**: All 14 seed events persist across restarts; event creation via form survives deployment; query response time < 100ms
- **Risks & Mitigations**: Schema migration complexity → start with a flat Event model matching the current `EventRecord` type exactly; refactor into relations later

### Feature 2: Authentication & User Profiles
- **Effort Estimate**: 2 person-weeks
- **Prerequisites**: Persistent database (Feature 1), OAuth app credentials (Google, Apple)
- **Implementation Phases**:
  1. **Auth Setup** (3 days): Install NextAuth.js v5. Configure Google + email magic link providers. Add `User`, `Account`, `Session` tables to Prisma schema.
  2. **User Profile UI** (3 days): Build profile page with name, interests (category preferences), event history. Add auth state to navbar (login/avatar). Protect event creation behind auth.
  3. **Social Graph Foundation** (2 days): Implement "Going"/"Interested" persistence (currently client-side only). Add `EventAttendance` junction table. Show attendance counts on event cards.
- **Success Metrics**: Users can sign in with Google in < 3 clicks; "Going/Interested" persists across sessions; 50%+ of event viewers log in within first month
- **Risks & Mitigations**: SPID integration is complex → defer to Phase 2; start with social login only

### Feature 3: Interactive Map View
- **Effort Estimate**: 1 person-week
- **Prerequisites**: None — lat/lng data already exists on every event
- **Implementation Phases**:
  1. **Map Component** (2 days): Install Leaflet + react-leaflet. Create `/map` page with OpenStreetMap tiles centered on Forlì (44.2226, 12.0409). Render event pins with category-colored markers.
  2. **Interactivity** (2 days): Add click-to-preview popups on pins. Implement category/date filter controls on the map page. Add "Near me" geolocation button.
  3. **Integration** (1 day): Add "Mappa" nav link. Replace the map placeholder on event detail pages with an actual embedded mini-map. Add "Open in Google Maps" deep link.
- **Success Metrics**: Map loads in < 2s; all events visible as pins; 20%+ of users navigate via map view
- **Risks & Mitigations**: Leaflet SSR issues → use dynamic import with `ssr: false`; tile bandwidth → use self-hosted tiles or Stadia Maps free tier

### Feature 4: PWA + Push Notifications
- **Effort Estimate**: 1.5 person-weeks
- **Prerequisites**: Authentication (Feature 2) for personalized push; deployed to HTTPS
- **Implementation Phases**:
  1. **PWA Shell** (2 days): Add `manifest.json` with PiazzaViva branding, icons at multiple sizes, `display: standalone`, theme color `#18181b`. Register service worker for offline shell caching.
  2. **Offline Support** (2 days): Cache event listing page and last-viewed events for offline browsing. Show "offline" banner with cached content. Implement stale-while-revalidate for API responses.
  3. **Push Notifications** (3 days): Integrate Firebase Cloud Messaging. Add notification preferences in user profile (by category). Send event reminders 2h before saved events. Send weekly "This Weekend" digest push.
- **Success Metrics**: Lighthouse PWA score ≥ 90; 30%+ of mobile users "Add to Home Screen"; push notification opt-in rate > 40%
- **Risks & Mitigations**: iOS Safari push limitations → use Web Push API (supported since iOS 16.4); FCM free tier sufficient for 10K users

### Feature 5: Event Image Upload & Gallery
- **Effort Estimate**: 1.5 person-weeks
- **Prerequisites**: Persistent database (Feature 1), cloud storage account
- **Implementation Phases**:
  1. **Upload Infrastructure** (2 days): Set up Cloudinary account (free tier: 25K transformations/month). Create upload API route with image validation (max 5MB, JPEG/PNG/WebP). Store URLs in database.
  2. **Event Images** (3 days): Replace text `image` field with actual hero images on EventCard and detail pages. Add image upload to CreateEventForm. Generate responsive `srcSet` variants via Cloudinary transformations.
  3. **OG Image Generation** (2 days): Use `next/og` (ImageResponse API) to generate dynamic Open Graph images for each event — showing title, date, venue, category gradient. Add meta tags for Twitter/Facebook/WhatsApp sharing.
- **Success Metrics**: 80%+ of new events include an image; OG images render correctly in WhatsApp/iMessage previews; page load time stays < 3s with images
- **Risks & Mitigations**: Cloudinary free tier limits → compress aggressively (WebP, 1200px max width); implement lazy loading for grid views

### Feature 6: Event Scraping Pipeline
- **Effort Estimate**: 3 person-weeks
- **Prerequisites**: Persistent database (Feature 1)
- **Implementation Phases**:
  1. **Scraper Framework** (3 days): Build a modular scraper architecture with source adapters (ForlìToday, Comune RSS, Facebook Graph API). Use Cheerio for HTML parsing, cron for scheduling. Run as a separate Node.js worker.
  2. **Event Extraction & Dedup** (5 days): Parse unstructured event listings into `EventRecord` format. Use LLM (GPT-4o mini) for category classification and structured extraction from messy HTML. Implement deduplication by title similarity + date + venue matching.
  3. **Curation Queue** (2 days): Build an admin review queue for scraped events before publishing. Add "source" field to events (manual, scraped, verified). Enable bulk approve/reject.
- **Success Metrics**: 50+ events/week auto-ingested; < 10% duplicate rate; admin review time < 5 min/day
- **Risks & Mitigations**: Source HTML changes break scrapers → use resilient selectors + LLM fallback extraction; Facebook API restrictions → scrape public pages only

### Feature 7: Multilingual Support (IT/EN)
- **Effort Estimate**: 1.5 person-weeks
- **Prerequisites**: None (can be done independently)
- **Implementation Phases**:
  1. **i18n Setup** (2 days): Install `next-intl`. Extract all hardcoded Italian strings into message files (`messages/it.json`, `messages/en.json`). Configure locale detection and URL-based switching.
  2. **Translation** (3 days): Translate all UI chrome (~150 strings). Keep event content in original language but add a "Translate" button using browser translation API. Update date/number formatters for locale.
  3. **SEO & Routing** (2 days): Add `hreflang` tags. Configure `/it/events` and `/en/events` routing. Update sitemap generation for both locales. Test with Google Search Console.
- **Success Metrics**: English version fully navigable; international student engagement +30%; SEO indexed in both languages
- **Risks & Mitigations**: Translation quality → use professional translator for key copy; machine-translate for bulk; event content stays in Italian (authentic)

### Feature 8: Ticketing & RSVP System
- **Effort Estimate**: 4 person-weeks
- **Prerequisites**: Authentication (Feature 2), persistent database (Feature 1)
- **Implementation Phases**:
  1. **RSVP Engine** (4 days): Add free RSVP flow with email confirmation. Generate QR codes (using `qrcode` library). Build check-in scanning page for organizers. Track attendance counts.
  2. **Payment Integration** (5 days): Integrate Stripe for paid tickets. Build checkout flow with ticket selection (general, student, group). Generate e-tickets with QR codes. Handle refunds and cancellations.
  3. **Organizer Tools** (5 days): Build ticket management dashboard — sales chart, attendee list export, check-in rate, revenue summary. Add student discount verification logic. Implement capacity limits and waitlists.
- **Success Metrics**: First paid ticket sold within 2 weeks of launch; 5% commission generating €30K/year at scale; check-in success rate > 95%
- **Risks & Mitigations**: PSD2 compliance → Stripe handles SCA; PagoPA for public events → defer to Phase 2; start with Stripe-only

### Feature 9: Organizer Dashboard
- **Effort Estimate**: 3 person-weeks
- **Prerequisites**: Authentication (Feature 2), persistent database (Feature 1)
- **Implementation Phases**:
  1. **Dashboard Shell** (3 days): Build `/dashboard` layout with sidebar nav. Show organizer's events list with status indicators (draft, published, past). Add quick stats: total views, RSVPs, upcoming events.
  2. **Event Management** (5 days): Add edit/cancel/duplicate functionality for events. Build multi-event series support (e.g., weekly markets). Add draft/publish workflow. Implement event cloning for recurring events.
  3. **Analytics & Communication** (5 days): Build analytics charts (views over time, RSVP conversion, category distribution). Add attendee communication (send updates to RSVPed users). Export attendee lists as CSV.
- **Success Metrics**: 50+ organizers onboarded in first quarter; average organizer manages 3+ events; 70% organizer retention month-over-month
- **Risks & Mitigations**: Low organizer adoption → seed by manually creating accounts for the top 20 Forlì organizers; Comune as anchor tenant

### Feature 10: "Stasera / Questo Weekend" Smart Digest
- **Effort Estimate**: 2 person-weeks
- **Prerequisites**: Persistent database (Feature 1), enough events to curate (~50+/month)
- **Implementation Phases**:
  1. **Digest Engine** (3 days): Build a digest generation service that selects top events for "tonight" and "this weekend" windows. Rank by: featured flag, category diversity, recency, popularity. Format as structured JSON.
  2. **In-App Experience** (3 days): Create a "Stasera" homepage section that dynamically updates based on time of day. After 6pm, show tonight's events prominently. On Friday, show weekend highlights. Add a sticky "Tonight" floating button on mobile.
  3. **Distribution Channels** (4 days): Build email newsletter template (MJML). Create WhatsApp-shareable digest page with beautiful OG preview. Add weekly cron job for email sends. Track open rates and click-through.
- **Success Metrics**: Digest email open rate > 40%; WhatsApp share link generates 500+ clicks/month; "Tonight" section drives 25%+ of event detail views
- **Risks & Mitigations**: Content scarcity → fallback to "This Week" if fewer than 3 events tonight; email deliverability → use Resend or Postmark with proper SPF/DKIM

---

## Part 5: Executive Summary

```
┌─────────────────────────────────────────────────────────┐
│ PROJECT VIABILITY SCORECARD                             │
├─────────────────────────────────────────────────────────┤
│ Current Market Fit:        [7/10] ███████░░░            │
│ Growth Potential:          [9/10] █████████░            │
│ Technical Foundation:      [6/10] ██████░░░░            │
│ Community Health:          [3/10] ███░░░░░░░            │
│ Competitive Position:      [9/10] █████████░            │
├─────────────────────────────────────────────────────────┤
│ OVERALL SCORE:             [7/10] ███████░░░            │
└─────────────────────────────────────────────────────────┘
```

### Score Justifications

- **Market Fit (7)**: Excellent problem-solution fit — the pain is real and well-documented (broken Comune website, fragmented Facebook events). However, the MVP currently has no persistence, no auth, and no real images, preventing actual user validation.
- **Growth Potential (9)**: Uncontested niche in Italian mid-sized cities. Clear expansion path: Forlì → Romagna → Emilia-Romagna → Italy. Student viral loop is a powerful acquisition channel. Municipal contracts provide B2G revenue stability.
- **Technical Foundation (6)**: Modern stack (Next.js 16, React 19, TypeScript, Tailwind 4) with clean architecture. However, the data layer is entirely in-memory, there are no tests, no CI/CD, and no deployment infrastructure. The UI code quality is high — well-structured components, proper server/client boundary, Italian i18n baked in.
- **Community Health (3)**: Solo developer, no external contributors, no public repository, no documentation beyond default README. This is pre-community stage.
- **Competitive Position (9)**: There is genuinely **no competitor** in this exact niche. Facebook Events is declining with young Italians, Eventbrite has zero local discovery, and the Comune website is broken. First-mover advantage is available for the taking.

### Bottom Line

**PiazzaViva has exceptional market positioning in an uncontested niche with a real, documented pain point and a clear path to revenue.** The technical prototype demonstrates strong UI/UX sensibility and correct architectural choices, but needs 4-6 weeks of infrastructure work (database, auth, images, deployment) before it can serve real users. **The single most important next step is Feature 1 (Persistent Database) + deployment to Vercel** — getting a live URL with real data persistence unlocks user validation, municipal partnership conversations, and everything else on the roadmap.

### Recommended Sequencing (16-week sprint plan)

```
Weeks 1-2:   Feature 1 — Database Migration + Deploy to Vercel
Weeks 3-4:   Feature 3 — Interactive Map (quick win with existing data)
Weeks 5-7:   Feature 2 — Authentication & User Profiles
Weeks 7-8:   Feature 4 — PWA + Push Notifications
Weeks 9-10:  Feature 5 — Image Upload & OG Images
Weeks 11-13: Feature 6 — Event Scraping Pipeline
Weeks 14-16: Feature 10 — Smart Digest + Email Newsletter
             ↓
             LAUNCH at University Welcome Week (September)
```

This sequence prioritizes: **persistence → visual wow-factor → user accounts → engagement loops → content scale → distribution channels** — building up to a September university welcome week launch that targets the highest-viral-coefficient user segment (6K+ incoming students) at their moment of maximum need.
