# DEPTH-AUDIT

## Executive summary

Deep audit completed across checkout, auth, billing, background jobs, uploads, data seeding, scraping, and notification reliability.

### Final status
- 🔴 fixed: 3
- 🟡 fixed: 6
- 🔴 open: 0
- 🟡 open: 0

Validation after fixes:
- `npm run typecheck` ✅
- `npm run build` ✅
- `npm run test:run` ✅ (151 tests)

## Findings

### 🔴 1. Paid checkout could create a valid ticket even when Stripe was unavailable
**Where:** `src/app/api/checkout/route.ts`

**Risk:** Paid flows could fall through as if they were free, creating active tickets without payment.

**Fix applied:**
- Stripe availability is checked before ticket creation for paid requests.
- Paid checkout now returns `503` when payments are unavailable.
- If checkout session creation fails after ticket creation, the ticket is cancelled instead of remaining active.
- Free checkout now explicitly emits the same ticket lifecycle events as successful paid flows.

**Status:** fixed.

### 🔴 2. Auth endpoint had no active rate limiting or brute-force enforcement
**Where:** `src/app/api/auth/route.ts`, `src/lib/security.ts`

**Risk:** Login/register endpoints were exposed to credential stuffing and repeated password guessing despite existing helper functions.

**Fix applied:**
- Wired IP-based auth rate limiting into the route.
- Wired email-based brute-force lockouts into login.
- Failed logins now increment counters; successful logins clear them.
- Email input is normalized before auth actions.

**Status:** fixed.

### 🔴 3. Simulated Stripe Connect onboarding persisted fake account IDs
**Where:** `src/lib/stripe-connect.ts`

**Risk:** Development onboarding could write fake `acct_sim_*` identifiers into the real user record and later mark onboarding as complete.

**Fix applied:**
- Simulated onboarding no longer writes fake Stripe account IDs to the database.
- `completeOnboarding()` now validates user/account state more strictly.
- Real Stripe onboarding still requires a real connected account.

**Status:** fixed.

### 🟡 4. Free tickets skipped downstream lifecycle integrations
**Where:** `src/app/api/tickets/route.ts`, `src/app/api/checkout/route.ts`, `src/lib/events.ts`

**Risk:** Free tickets could miss confirmation/notification flows and capacity-related integrations because no domain events were emitted.

**Fix applied:**
- Free ticket creation now emits `ticket.created` and `ticket.paid` events.
- Ticket confirmation and organizer updates now have in-app fallback notifications when email delivery is unavailable.
- Event cancellation emails now fall back to in-app notifications.

**Status:** fixed.

### 🟡 5. Production CSRF protection relied on a hardcoded fallback secret
**Where:** `src/lib/security.ts`

**Risk:** A shared fallback secret weakens CSRF protection in production.

**Fix applied:**
- Production now requires `CSRF_SECRET`.
- Development keeps a clearly dev-only fallback.
- Validation fails closed if the secret is unavailable in production.

**Status:** fixed.

### 🟡 6. Scraper background job was still a stub
**Where:** `src/lib/jobs.ts`

**Risk:** Scheduled scraper runs appeared healthy while doing no real work.

**Fix applied:**
- `scraper_run` now executes `runAllScrapers()`.
- Job logs now report actual ingest/duplicate/error totals.

**Status:** fixed.

### 🟡 7. Scraper failures were swallowed with almost no debugging signal
**Where:** `src/lib/scrapers/index.ts`

**Risk:** Broken sources and ingestion failures could silently degrade event freshness.

**Fix applied:**
- Added explicit source-level and event-level error logging.
- Failed source runs are now represented in the aggregated results.
- RSS fetch failures now log HTTP/error context.

**Status:** fixed.

### 🟡 8. Local upload fallback returned placeholder URLs that were not backed by a route
**Where:** `src/lib/upload.ts`

**Risk:** Development uploads could succeed logically but render broken images.

**Fix applied:**
- Local fallback now returns an inline data URL derived from the uploaded file.
- Returned variants stay displayable without extra server plumbing.

**Status:** fixed.

### 🟡 9. Demo event seeding could happen automatically in runtime data access
**Where:** `src/lib/data.ts`

**Risk:** Empty production databases could be silently repopulated with demo events.

**Fix applied:**
- Automatic seeding is now disabled in production by default.
- Demo seeding requires non-production mode or explicit `ALLOW_DEMO_SEED=true`.

**Status:** fixed.

## Notes
- Existing lint noise in unrelated files still exists and was not part of this fix pass.
- Next.js still reports the pre-existing `middleware` → `proxy` deprecation warning during build.

## Conclusion
All verified 🔴 and 🟡 issues identified in this audit pass were fixed and validated without creating a commit.
