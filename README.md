# PiazzaViva 🏛️

**La piattaforma degli eventi di Forlì — scopri, partecipa, organizza.**

PiazzaViva è un marketplace hyperlocal per la scoperta e la biglietteria di eventi nelle città italiane medio-piccole, partendo da Forlì (pop. 118K). Aggrega eventi manuali, feed RSS automatici e contenuti arricchiti dall'AI in una piattaforma unificata con mappa interattiva, ticketing integrato e pagamenti via Stripe Connect.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Next.js 16 (App Router)                │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────┐  │
│  │  25 Pages │  │ 56+ APIs │  │ Middleware│  │ SSE/Cron   │  │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └─────┬──────┘  │
│       │              │             │               │         │
│  ┌────┴──────────────┴─────────────┴───────────────┴──────┐  │
│  │                  29 Lib Modules                        │  │
│  │  auth · events · stripe · ai · scrapers · analytics    │  │
│  │  venues · waitlist · verification · monitoring · ...    │  │
│  └──────────────────────┬─────────────────────────────────┘  │
│                         │                                    │
│  ┌──────────────────────┴─────────────────────────────────┐  │
│  │            Prisma ORM (22 Models)                      │  │
│  │    SQLite (dev) ←→ LibSQL Adapter ←→ Turso (prod)      │  │
│  └────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
         │               │              │
    ┌────┴────┐    ┌─────┴────┐   ┌─────┴─────┐
    │  Stripe │    │ OpenAI   │   │ Leaflet   │
    │ Connect │    │ (AI/NLU) │   │ Maps/OSM  │
    └─────────┘    └──────────┘   └───────────┘
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 16, React 19, TypeScript |
| **Database** | Prisma 7.8, SQLite (dev), Turso/LibSQL (prod) |
| **Styling** | Tailwind CSS 4, CVA, clsx, tailwind-merge |
| **Maps** | Leaflet + React-Leaflet + OpenStreetMap |
| **Payments** | Stripe Checkout + Connect (Express) |
| **AI** | OpenAI API with heuristic fallbacks |
| **Testing** | Vitest (unit, 150+ tests), Playwright (E2E) |
| **CI/CD** | GitHub Actions, Vercel (CDG1 region, Paris) |
| **Monitoring** | Structured logging, metrics, Sentry-compatible |

## Quick Start

```bash
# 1. Clone and install
git clone https://github.com/forli/piazza-viva.git
cd piazza-viva
npm ci

# 2. Generate Prisma client
npx prisma generate

# 3. Create database and run migrations
npx prisma db push

# 4. Seed with sample data (50+ real Forlì events)
npx tsx prisma/seed.ts

# 5. Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

Create a `.env` file in the project root:

```env
# ── Required ────────────────────────────────────────
DATABASE_URL="file:prisma/dev.db"

# ── Production Database (Turso) ─────────────────────
# TURSO_DATABASE_URL="libsql://your-db.turso.io"
# TURSO_AUTH_TOKEN="your-auth-token"

# ── Stripe (Payments) ──────────────────────────────
# STRIPE_SECRET_KEY="sk_test_..."
# STRIPE_WEBHOOK_SECRET="whsec_..."
# STRIPE_CONNECT_CLIENT_ID="ca_..."

# ── AI (OpenAI) ────────────────────────────────────
# OPENAI_API_KEY="sk-..."

# ── Email (Resend) ─────────────────────────────────
# RESEND_API_KEY="re_..."

# ── Monitoring ─────────────────────────────────────
# SENTRY_DSN="https://..."
# SLACK_ALERT_WEBHOOK="https://hooks.slack.com/..."

# ── Security ──────────────────────────────────────
# CSRF_SECRET="random-32-char-string"
# ADMIN_API_KEY="admin-secret-key"
# API_KEYS="key1,key2,key3"
# CRON_SECRET="cron-secret"

# ── Application ───────────────────────────────────
# NEXT_PUBLIC_BASE_URL="https://piazzaviva.it"
```

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # 56+ API routes
│   │   ├── public/        # Public API (key-authenticated)
│   │   ├── embed/         # Embeddable widget
│   │   ├── ai/            # AI classification/enhancement
│   │   ├── connect/       # Stripe Connect endpoints
│   │   └── ...
│   ├── admin/             # Admin dashboard pages
│   ├── auth/              # Login/Register
│   ├── dashboard/         # Organizer dashboard
│   ├── events/            # Event pages
│   ├── organizers/        # Organizer profiles & onboarding
│   ├── embed/             # Widget builder page
│   ├── error.tsx          # Error boundary
│   ├── not-found.tsx      # 404 page
│   └── layout.tsx         # Root layout
├── components/            # 40+ React components
│   ├── error-boundary.tsx # Client error boundary
│   ├── loading-skeletons.tsx
│   ├── empty-states.tsx
│   ├── toast.tsx          # Toast notification system
│   └── ...
├── lib/                   # 30+ business logic modules
│   ├── auth.ts            # Authentication & sessions
│   ├── db.ts              # Database connection (SQLite/Turso)
│   ├── security.ts        # Rate limiting, CSRF, sanitization
│   ├── validation.ts      # Input validation schemas
│   ├── monitoring.ts      # Metrics & alerting pipeline
│   ├── stripe-connect.ts  # Stripe Connect marketplace
│   ├── scrapers/          # RSS/web scraper adapters
│   │   ├── index.ts       # Core scraper engine
│   │   ├── forlitoday.ts  # ForlìToday RSS adapter
│   │   ├── university.ts  # UniBO campus adapter
│   │   └── municipal.ts   # Comune di Forlì adapter
│   └── ...
├── middleware.ts           # Security headers & CORS
└── generated/             # Prisma generated client
prisma/
├── schema.prisma          # 22 data models
└── seed.ts                # Database seeder (50+ events)
tests/
├── unit/                  # 150+ unit tests (Vitest)
└── e2e/                   # E2E tests (Playwright)
```

## Scripts

```bash
npm run dev          # Start development server
npm run build        # Production build
npm run start        # Start production server
npm run test         # Run unit tests (watch mode)
npm run test:run     # Run unit tests (CI mode)
npm run test:coverage # Run with coverage report
npm run test:e2e     # Run Playwright E2E tests
npm run lint         # ESLint
npm run typecheck    # TypeScript type checking
```

## Key Features (67 total across 5 iterations)

### Discovery & Content
- 🗺️ Interactive Leaflet map with OpenStreetMap
- 🔍 Full-text search with AI-powered NLU
- 📅 Calendar view with date filtering
- 📡 RSS scraper pipeline (ForlìToday, UniBO, Comune)
- 🤖 AI content classification, enhancement, translation
- 🏛️ Venue intelligence graph with claiming

### Ticketing & Payments
- 🎫 QR code tickets with check-in
- 💳 Stripe Checkout + Connect (Express OAuth)
- 📊 Commission tiers by verification level
- 🔄 Waitlist with auto-notification

### Engagement
- 💬 Threaded comments
- 📱 Progressive Web App (offline-first)
- 🔔 Notification orchestrator (email/push/in-app)
- 📆 Calendar sync (Google, Outlook, .ics)
- ♿ WCAG 2.1 accessibility

### Platform Operations
- 🔒 Rate limiting & security hardening
- 📈 Monitoring & alerting pipeline
- 🏗️ Organizer onboarding funnel
- 🧩 Embed widget & public API
- 🌍 Multi-city architecture
- ✓ Organizer verification (4 tiers)

## Deployment

### Vercel (Recommended)

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Build command: `npx prisma generate && next build`
4. The `vercel.json` is pre-configured with:
   - CDG1 region (Paris) for Italian latency
   - Hourly cron job for scraping/digest
   - Security headers on all API routes

### Turso Database Setup

```bash
# Install Turso CLI
curl -sSfL https://get.tur.so/install.sh | bash

# Create database
turso db create piazzaviva --location cdg

# Get connection details
turso db show piazzaviva --url
turso db tokens create piazzaviva

# Set in Vercel environment variables:
# TURSO_DATABASE_URL=libsql://piazzaviva-xxx.turso.io
# TURSO_AUTH_TOKEN=eyJhbG...
```

### Stripe Connect Setup

1. Create a Stripe account at stripe.com
2. Enable Connect in the Stripe Dashboard
3. Create a Connect Application (Express type)
4. Set STRIPE_SECRET_KEY, STRIPE_CONNECT_CLIENT_ID, STRIPE_WEBHOOK_SECRET
5. Configure webhook endpoint: `https://piazzaviva.it/api/webhooks/stripe`

## Public API

PiazzaViva exposes a read-only public API for external integrations.

```bash
# List events
curl -H "X-API-Key: YOUR_KEY" \
  https://piazzaviva.it/api/public/events?city=Forlì&category=musica

# List venues
curl -H "X-API-Key: YOUR_KEY" \
  https://piazzaviva.it/api/public/venues?city=Forlì
```

Rate limit: 1000 requests/hour per API key.

## Embed Widget

Add PiazzaViva events to any website:

```html
<iframe
  src="https://piazzaviva.it/api/embed?city=Forlì&limit=5&theme=light"
  width="100%" height="400"
  style="border:none;border-radius:12px"
  title="Eventi a Forlì"
></iframe>
```

See the [widget builder](/embed) for configuration options.

## License

Private — All rights reserved.
