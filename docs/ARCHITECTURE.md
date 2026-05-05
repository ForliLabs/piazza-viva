# PiazzaViva Architecture

> Hyperlocal event marketplace built on Next.js 16 App Router with a modular, event-driven architecture.

---

## System Overview

```mermaid
graph TB
    subgraph Client["Browser / PWA"]
        Pages["25 Pages<br/>(SSR + Client)"]
        Components["46 React Components"]
        ServiceWorker["Service Worker<br/>(Offline)"]
    end

    subgraph Edge["Edge Layer"]
        Middleware["middleware.ts<br/>Security Headers · CORS · Request IDs"]
    end

    subgraph API["API Layer (67 Routes)"]
        PublicAPI["Public API<br/>/api/public/*"]
        InternalAPI["Internal APIs<br/>/api/events, auth, ..."]
        AdminAPI["Admin APIs<br/>/api/admin/*"]
        Webhooks["Webhooks<br/>/api/webhooks/stripe"]
        Cron["Cron<br/>/api/cron"]
        SSE["SSE<br/>/api/events/[id]/live"]
    end

    subgraph Lib["Business Logic (35 Modules)"]
        Auth["auth.ts"]
        Security["security.ts"]
        EventBus["events.ts<br/>(Domain Event Bus)"]
        AI["ai.ts"]
        Tickets["tickets.ts"]
        Stripe["stripe.ts<br/>stripe-connect.ts"]
        Venues["venues.ts"]
        Analytics["analytics.ts"]
        Notifications["notifications.ts"]
        Jobs["jobs.ts"]
        Scrapers["scrapers/*"]
        Monitoring["monitoring.ts<br/>observability.ts"]
    end

    subgraph Data["Data Layer"]
        Prisma["Prisma ORM<br/>(22 Models)"]
        SQLite["SQLite<br/>(Development)"]
        Turso["Turso / LibSQL<br/>(Production)"]
    end

    subgraph External["External Services"]
        StripeExt["Stripe<br/>Checkout + Connect"]
        OpenAI["OpenAI API<br/>GPT-4o-mini"]
        Resend["Resend<br/>Transactional Email"]
        Sentry["Sentry<br/>Error Tracking"]
        Slack["Slack<br/>Alert Webhooks"]
        OSM["OpenStreetMap<br/>Map Tiles"]
    end

    Client --> Edge --> API
    API --> Lib
    Lib --> Prisma
    Prisma --> SQLite
    Prisma --> Turso
    Lib --> StripeExt
    Lib --> OpenAI
    Lib --> Resend
    Monitoring --> Sentry
    Monitoring --> Slack
    Pages --> OSM
```

---

## Data Model (ERD)

The Prisma schema defines 22 models across 5 domain areas:

```mermaid
erDiagram
    User ||--o{ Session : has
    User ||--o{ Event : organizes
    User ||--o{ EventAttendance : attends
    User ||--o{ Ticket : purchases
    User ||--o{ Comment : writes
    User ||--o{ Notification : receives
    User ||--o{ NotificationPreference : configures
    User ||--o{ PushSubscription : subscribes
    User ||--o{ Follow : follows
    User ||--o{ Waitlist : joins
    User ||--o{ EventRequest : requests
    User ||--o{ EventPledge : pledges
    User ||--o{ OrganizerVerification : verifies
    User ||--o{ Payout : earns
    User ||--o{ Venue : claims

    Event ||--o{ EventAttendance : has
    Event ||--o{ Ticket : sells
    Event ||--o{ EventView : tracks
    Event ||--o{ Comment : receives
    Event ||--o{ EventPhoto : has
    Event ||--o{ Waitlist : has
    Event ||--o{ EventReport : reported
    Event ||--o{ SocialSignal : generated_from
    Event ||--o| EventMemory : remembers
    Event }o--|| Venue : hosted_at

    Venue ||--o{ Event : hosts

    EventRequest ||--o{ EventPledge : funded_by

    ScrapedSource ||--o{ SocialSignal : produces

    FunnelEvent }o--|| Event : tracks
```

### Key Model Relationships

| Model | Purpose | Key Fields |
|-------|---------|------------|
| **User** | Accounts with roles & verification | `role`, `verificationTier`, `stripeAccountId` |
| **Event** | Core event listing | `status`, `source`, `category`, `capacity`, `seriesId` |
| **Ticket** | QR-code tickets | `qrCode`, `status`, `checkedIn`, `type` |
| **Venue** | Venue intelligence | `vibes`, `avgConversionRate`, `claimStatus` |
| **Job** | Background job queue | `type`, `status`, `retryCount`, `idempotencyKey` |
| **FunnelEvent** | Analytics funnel | `action`, `sessionId`, `channel` |
| **Notification** | Multi-channel notifications | `channel`, `type`, `read` |
| **Follow** | Social graph | `targetType` (user/organizer/venue) |
| **Waitlist** | Capacity management | `position`, `notified`, `expiresAt` |
| **EventPledge** | Demand-driven pledges | `amount`, `status` (held/released/refunded) |

---

## Request Lifecycle

```mermaid
sequenceDiagram
    participant Browser
    participant Middleware
    participant Route
    participant Security
    participant Auth
    participant Logic
    participant Prisma
    participant External

    Browser->>Middleware: HTTP Request
    Middleware->>Middleware: Security headers<br/>CORS<br/>Request ID
    Middleware->>Route: NextResponse.next()

    Route->>Security: checkRateLimit(IP)
    Security-->>Route: { allowed, remaining }

    alt Rate Limited
        Route-->>Browser: 429 Too Many Requests
    end

    Route->>Auth: getCurrentUser()
    Auth->>Prisma: session.findUnique(token)
    Prisma-->>Auth: Session + User
    Auth-->>Route: User | null

    Route->>Logic: Business logic
    Logic->>Prisma: Database queries
    Prisma-->>Logic: Results
    Logic->>External: Stripe / OpenAI / Resend
    External-->>Logic: Response
    Logic-->>Route: Result

    Route-->>Browser: JSON Response
```

---

## Domain Event Bus

The application uses an in-process, typed pub/sub event bus (`src/lib/events.ts`) to decouple cross-cutting concerns. Handlers are fire-and-forget with error isolation.

```mermaid
flowchart LR
    subgraph Triggers
        TicketPaid["ticket.paid"]
        TicketCreated["ticket.created"]
        AttendanceCreated["attendance.created"]
        EventCreated["event.created"]
        EventCancelled["event.cancelled"]
    end

    subgraph Handlers
        EmailConfirm["Send ticket<br/>confirmation email"]
        OrganizerNotify["Notify organizer"]
        CapacityCheck["Check capacity<br/>(near-full warning)"]
        FriendNotify["Notify followers<br/>(friend going)"]
        CategoryNotify["Notify category<br/>subscribers"]
        CancelEmail["Email all<br/>attendees"]
    end

    TicketPaid --> EmailConfirm
    TicketPaid --> OrganizerNotify
    TicketCreated --> CapacityCheck
    AttendanceCreated --> FriendNotify
    EventCreated --> CategoryNotify
    EventCancelled --> CancelEmail
```

### Event Types

| Event | Payload | Handlers |
|-------|---------|----------|
| `ticket.paid` | ticketId, eventId, email, qrCode, price | Email confirmation, organizer notification |
| `ticket.created` | ticketId, eventId, userId | Capacity check, near-full warning |
| `ticket.cancelled` | ticketId, eventId | — |
| `attendance.created` | userId, eventId, type | Notify followers if visible |
| `attendance.removed` | userId, eventId | — |
| `event.created` | eventId, category, organizerId | Notify category subscribers & followers |
| `event.updated` | eventId | — |
| `event.cancelled` | eventId, title | Email all attendees |
| `comment.created` | commentId, eventId, userId | — |
| `recommendation.ready` | userId | — |

---

## Scraper Pipeline

```mermaid
flowchart TD
    Cron["Vercel Cron<br/>(hourly)"] -->|POST /api/cron| Runner["runAllScrapers()"]

    Runner --> Sources["Load enabled<br/>ScrapedSource records"]

    Sources --> ForliToday["ForlìToday<br/>RSS Adapter"]
    Sources --> UniBO["UniBO Campus<br/>Web Adapter"]
    Sources --> Municipal["Comune di Forlì<br/>Web Adapter"]
    Sources --> GenericRSS["Generic RSS<br/>Adapter"]

    ForliToday --> Parse["Parse & Extract"]
    UniBO --> Parse
    Municipal --> Parse
    GenericRSS --> Parse

    Parse --> Classify["classifyCategory()<br/>Keyword matching"]
    Classify --> Dedup["isDuplicate()<br/>Title + date check"]
    Dedup --> Fuzzy["isFuzzyDuplicate()<br/>Levenshtein distance"]

    Fuzzy -->|New| Ingest["Create Event<br/>(status: draft)"]
    Fuzzy -->|Duplicate| Skip["Skip"]

    Ingest --> AI["AI Enhancement<br/>(optional)"]
    AI --> Review["Admin Review<br/>Queue"]
```

### Adapter Interface

All scrapers implement the `SourceAdapter` interface:

```typescript
interface SourceAdapter {
  name: string;
  type: "rss" | "web" | "api";
  scrape(): Promise<ScrapedEvent[]>;
}
```

---

## Payment Flow (Stripe Connect)

```mermaid
sequenceDiagram
    participant Buyer
    participant PiazzaViva
    participant Stripe
    participant Organizer

    Note over Organizer: One-time: Connect onboarding
    Organizer->>PiazzaViva: POST /api/connect/onboard
    PiazzaViva->>Stripe: Create Express account
    Stripe-->>Organizer: Onboarding URL
    Organizer->>Stripe: Complete onboarding
    Stripe->>PiazzaViva: account.updated webhook

    Note over Buyer: Ticket purchase
    Buyer->>PiazzaViva: POST /api/checkout
    PiazzaViva->>PiazzaViva: createTicket() + calculatePayoutSplit()
    PiazzaViva->>Stripe: Create Checkout Session<br/>(with application_fee)
    Stripe-->>Buyer: Redirect to Checkout

    Buyer->>Stripe: Complete payment
    Stripe->>PiazzaViva: checkout.session.completed webhook
    PiazzaViva->>PiazzaViva: Activate ticket<br/>Emit ticket.paid event

    Note over Stripe: Automatic transfer
    Stripe->>Organizer: Transfer (amount - commission)
    Stripe->>PiazzaViva: transfer.created webhook
    PiazzaViva->>PiazzaViva: Update payout record
```

### Commission Tiers

| Verification Tier | Commission Rate | Requirements |
|---|---|---|
| Unverified | 5% | Default |
| Verified | 3% | Partita IVA or association docs |
| Municipal Partner | 2% | Municipal letter |
| Featured Partner | 2% | Featured partnership agreement |

---

## Notification System

```mermaid
flowchart TD
    Event["Domain Event<br/>(e.g., ticket.paid)"] --> Orchestrator["notifyUser()"]

    Orchestrator --> Prefs["Check user<br/>preferences"]

    Prefs --> InApp["In-App<br/>Notification"]
    Prefs --> Email["Email<br/>(via Resend)"]
    Prefs --> Push["Web Push<br/>(via PushSubscription)"]

    InApp --> DB["Store in DB<br/>(Notification table)"]
    Email --> Resend["Resend API"]
    Push --> WebPush["Web Push API"]

    DB --> Bell["Notification Bell<br/>(polling)"]
```

### Notification Types

| Type | Category | Default Channels |
|---|---|---|
| `event_reminder` | reminders | email, in_app, push |
| `ticket_confirmed` | tickets | email, in_app, push |
| `new_event` | events | in_app |
| `event_cancelled` | events | email, in_app |
| `comment` | social | in_app |
| `friend_going` | social | in_app |
| `near_full` | events | in_app |

---

## Background Job System

```mermaid
flowchart TD
    Trigger["Trigger Sources"] --> Enqueue["enqueueJob()"]

    Enqueue --> JobTable["Job Table<br/>(Prisma)"]

    Cron["Vercel Cron<br/>(hourly)"] --> Process["processNextJob()"]

    Process --> Claim["Claim job<br/>(status: running)"]
    Claim --> Execute["executeJob()"]

    Execute --> DigestSend["digest_send"]
    Execute --> Reminder["event_reminder"]
    Execute --> RecsRefresh["recommendation_refresh"]
    Execute --> ScraperRun["scraper_run"]
    Execute --> StripeRecon["stripe_reconciliation"]
    Execute --> SocialIngest["social_signal_ingest"]
    Execute --> MemoryGen["event_memory_generate"]

    Execute -->|Success| Complete["status: completed"]
    Execute -->|Failure| Retry{"retryCount < maxRetries?"}
    Retry -->|Yes| Backoff["Reschedule with<br/>exponential backoff"]
    Retry -->|No| Failed["status: failed"]
```

### Job Types

| Type | Schedule | Description |
|---|---|---|
| `digest_send` | Friday 16:00 | Weekly event digest email |
| `event_reminder` | Every hour | 2-hour pre-event reminders |
| `recommendation_refresh` | Midnight | Recalculate user affinities |
| `scraper_run` | Every 6 hours | Run all source adapters |
| `stripe_reconciliation` | Daily 3am | Cancel stale payment tickets |
| `social_signal_ingest` | On-demand | Process social media signals |
| `event_memory_generate` | On-demand | Generate post-event summaries |

### Idempotency

Jobs use `idempotencyKey` (e.g., `digest_2025-07-15`) to prevent duplicate scheduling. If a job with the same key is already `pending` or `running`, the enqueue is a no-op.

---

## Monitoring & Alerting

```mermaid
flowchart LR
    subgraph Sources
        APIReq["API Requests"]
        Errors["Errors"]
        Jobs["Job Queue"]
    end

    subgraph Pipeline
        Buffer["In-memory<br/>MetricBuffer<br/>(max 500)"]
        AlertRules["Alert Rules"]
    end

    subgraph Outputs
        Logger["Structured JSON<br/>Logs"]
        Slack["Slack<br/>Webhooks"]
        SentryOut["Sentry"]
        Dashboard["Health API<br/>/api/health"]
    end

    APIReq --> Buffer
    Errors --> Buffer
    Buffer --> AlertRules

    AlertRules -->|high_error_rate > 10%| Slack
    AlertRules -->|payment_failures >= 3/hr| Slack
    AlertRules -->|job_queue_stall > 30min| Slack
    AlertRules -->|p95_latency > 5000ms| Slack

    Buffer --> Logger
    Errors --> SentryOut
    Buffer --> Dashboard
```

### Alert Rules

| Rule | Severity | Threshold | Cooldown |
|---|---|---|---|
| `high_error_rate` | Critical | >10% error rate (5min window) | 15 min |
| `payment_failures` | Critical | ≥3 failures in 1 hour | 15 min |
| `job_queue_stall` | Warning | Jobs running >30 minutes | 15 min |
| `high_latency` | Warning | P95 >5000ms (5min window) | 15 min |

---

## Security Architecture

### Authentication Flow

```mermaid
sequenceDiagram
    participant User
    participant API as POST /api/auth
    participant Auth as auth.ts
    participant DB as Prisma

    User->>API: { action: "login", email, password }
    API->>Auth: loginUser(email, password)
    Auth->>DB: user.findUnique({ email })
    DB-->>Auth: User (with passwordHash)
    Auth->>Auth: verifyPassword(password, "salt:hash")
    Note over Auth: PBKDF2 · 10K iterations · SHA-512
    Auth->>DB: session.create({ token, expiresAt })
    Auth->>Auth: Set httpOnly cookie (pv_session)
    Auth-->>API: User
    API-->>User: { user: { id, email, name } }
```

### Security Layers

| Layer | Mechanism | Location |
|---|---|---|
| **Transport** | HSTS, TLS | Middleware |
| **Headers** | CSP, X-Frame-Options, CORS | Middleware |
| **Rate limiting** | Sliding window, per-IP | `security.ts` |
| **Brute force** | Exponential backoff after 5 failures | `security.ts` |
| **Input** | Sanitization (XSS), validation | `security.ts`, `validation.ts` |
| **CSRF** | HMAC-based token derivation | `security.ts` |
| **Auth** | PBKDF2 password hashing, session tokens | `auth.ts` |
| **API keys** | Key validation for public/admin APIs | `security.ts` |

---

## Recommendation Engine

```mermaid
flowchart TD
    User["User Profile"] --> Interests["Interest Match<br/>(40% weight)"]
    User --> History["Attendance History<br/>(30% weight)"]

    Events["Future Events"] --> Trending["Trending Score<br/>(20% weight)"]
    Events --> Recency["Recency Boost<br/>(10% weight)"]

    Interests --> Score["Affinity Score<br/>(0.0 – 1.0)"]
    History --> Score
    Trending --> Score
    Recency --> Score

    Score --> Diversity["Category Diversity<br/>Filter (max 40%)"]
    Diversity --> Results["Top N<br/>Recommendations"]
```

### Scoring Factors

| Factor | Weight | Signal |
|---|---|---|
| Interest match | 40% | User's declared interests contain event category |
| Attendance history | 30% | Past attendance frequency in same category |
| Trending | 20% | Recent attendance count (last 7 days) |
| Recency | 10% | Days until event (boost for ≤7 days) |

---

## Deployment Architecture

```mermaid
flowchart LR
    subgraph Vercel["Vercel (CDG1 — Paris)"]
        Edge["Edge Network"]
        Serverless["Serverless Functions"]
        CronRunner["Cron (hourly)"]
    end

    subgraph Turso["Turso (CDG — Paris)"]
        LibSQL["LibSQL Database"]
    end

    subgraph Services
        StripeSvc["Stripe API"]
        OpenAISvc["OpenAI API"]
        ResendSvc["Resend API"]
    end

    Users["Italian Users"] --> Edge
    Edge --> Serverless
    CronRunner --> Serverless
    Serverless --> LibSQL
    Serverless --> StripeSvc
    Serverless --> OpenAISvc
    Serverless --> ResendSvc
```

### Latency Optimization

- **Vercel CDG1 region** (Paris) — ~15ms to northern Italy
- **Turso CDG** — co-located with Vercel functions
- **LibSQL adapter** — HTTP-based protocol (no persistent connections needed)
- **Edge middleware** — security headers applied at the edge, before function invocation

---

## Technology Decisions

| Decision | Choice | Rationale |
|---|---|---|
| **Framework** | Next.js 16 App Router | SSR + API routes in one deployment, React Server Components |
| **Database** | SQLite → Turso | Zero-ops in dev, globally distributed in prod via LibSQL |
| **ORM** | Prisma 7.8 | Type-safe queries, LibSQL adapter, migration support |
| **Payments** | Stripe Connect Express | Marketplace model, handles Italian compliance (fattura) |
| **AI** | OpenAI with fallbacks | Always-functional without API key; AI enhances but isn't required |
| **Maps** | Leaflet + OSM | Free, no API key needed, works offline |
| **Email** | Resend | Simple API, good deliverability, optional dependency |
| **Job queue** | DB-backed (Job model) | No Redis/external dependency, sufficient for serverless |
| **Validation** | Custom (zero-dep) | Italian error messages, no bundle overhead |
| **Auth** | Session cookies + PBKDF2 | Simple, secure, no JWT complexity |
| **Event bus** | In-process pub/sub | Sufficient for single-process serverless; upgrade path to SQS/Redis |
