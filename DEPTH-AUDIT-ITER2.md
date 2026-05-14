# Depth Audit — Iteration 2

## Scope
Focused on API consistency, validation coverage, security, performance, and test coverage for the surfaces touched in this iteration.

## Executive summary
The second depth pass found issues concentrated around server trust boundaries, missing auth/validation on a few write paths, timing-attack resistance, background-job reliability, and inconsistent data modeling for newer event and ticket states. All actionable findings from this pass were fixed.

### Final status
- High severity fixed: 5
- Medium severity fixed: 5
- Open high/medium items from this pass: 0

## Findings

### 1. Event creation trusted client-controlled organizer identity
**Areas:** `src/app/api/events/route.ts`, `src/components/create-event-form.tsx`

**Risk:** A client could attempt to create events on behalf of another organizer or create events without the correct role.

**Fix applied:**
- Event creation now requires an authenticated organizer/admin.
- Organizer identity is derived on the server from the current session.
- The create form no longer submits organizer ownership data.

**Status:** fixed.

### 2. Checkout still trusted client-side pricing and lacked stronger request controls
**Areas:** `src/app/api/checkout/route.ts`, `src/lib/tickets.ts`

**Risk:** Client-submitted totals could drift from canonical event pricing, and payment routes had inconsistent guardrails.

**Fix applied:**
- Checkout now validates the request body and rate-limits payment attempts.
- The server reloads the canonical event price and recomputes ticket cost authoritatively.
- Mismatched prices are rejected.

**Status:** fixed.

### 3. Ticket lookup and check-in endpoints exposed too much event access
**Areas:** `src/app/api/tickets/route.ts`

**Risk:** QR lookup/check-in flows could be used outside the correct organizer/admin context.

**Fix applied:**
- QR lookups now require authentication.
- Check-in and lookup now verify organizer/admin role plus event ownership.
- Paid events are prevented from bypassing the checkout route through direct ticket creation.

**Status:** fixed.

### 4. Venue creation lacked auth and server-side validation
**Areas:** `src/app/api/venues/route.ts`, `src/lib/validation.ts`

**Risk:** The route accepted unchecked write input and allowed unauthenticated venue creation.

**Fix applied:**
- Venue creation now requires organizer/admin access.
- The route now applies server-side venue validation.
- Venue writes are rate-limited by client IP.

**Status:** fixed.

### 5. Secret and key comparisons were not consistently timing-safe
**Areas:** `src/lib/security.ts`, `src/lib/auth.ts`

**Risk:** API/admin key checks and password verification had avoidable timing side channels.

**Fix applied:**
- Added reusable timing-safe string comparison helpers for API/admin keys.
- Password verification now compares derived hashes with `timingSafeEqual`.

**Status:** fixed.

### 6. Cron and digest execution could fail open or ignore preferences
**Areas:** `src/app/api/cron/route.ts`, `src/app/api/digest/send/route.ts`, `src/lib/jobs.ts`

**Risk:** Production background routes could run without the expected secret and digest delivery could ignore notification preferences.

**Fix applied:**
- Production cron/digest routes now fail closed if `CRON_SECRET` is missing.
- Digest sends and jobs now respect notification preferences before sending.

**Status:** fixed.

### 7. Several input-heavy routes still had inconsistent validation and throttling
**Areas:** `src/app/api/events/[id]/edit/route.ts`, `src/app/api/events/search/route.ts`, `src/app/api/profile/route.ts`, `src/app/api/upload/route.ts`

**Risk:** Inconsistent request validation increased the chance of malformed data, abuse, and hard-to-debug route behavior.

**Fix applied:**
- Added or tightened validation across event edit, search, profile, and upload flows.
- Wired rate limiting where it was missing.

**Status:** fixed.

### 8. Background job execution had avoidable race and throughput issues
**Areas:** `src/lib/jobs.ts`

**Risk:** Job claiming could double-work items under contention, and recommendation refreshes used overly chatty database writes.

**Fix applied:**
- Job claiming now uses safer `updateMany` claim semantics.
- Recommendation refresh now batches deletes/inserts in a transaction.

**Status:** fixed.

### 9. Event/ticket data model and moderation states were inconsistent with behavior
**Areas:** `prisma/schema.prisma`, `src/lib/data.ts`, `src/lib/stripe.ts`, `src/lib/types.ts`, `src/lib/validation.ts`, `src/app/api/admin/queue/route.ts`

**Risk:** Missing fields and incomplete status coverage made new flows brittle and moderation outcomes ambiguous.

**Fix applied:**
- Added `endDate` support through validation, types, and persistence.
- Added `rejected` event handling instead of hard-deleting moderated items.
- Added `stripePaymentIntentId` persistence for better payment/refund linkage.

**Status:** fixed.

### 10. Test coverage did not cover new auth and ticket hardening well enough
**Areas:** `tests/unit/auth.test.ts`, `tests/unit/tickets.test.ts`

**Risk:** Security and ticketing regressions could slip through without fast feedback.

**Fix applied:**
- Added auth hash/verify tests.
- Added ticket pricing, capacity, check-in, cancellation, and stats tests.

**Status:** fixed.

## Validation
- `npm run test:run` ✅ (162 tests)
- `npm run typecheck` ✅
- `npm run build` ✅
- Targeted ESLint on touched files ✅

## Notes
- Full-repo `npm run lint` still reports pre-existing unrelated failures outside this audit scope.
- Next.js still emits the pre-existing `middleware` → `proxy` deprecation warning during build.

## Conclusion
All verified iteration-2 depth findings were fixed and revalidated without creating a commit.
