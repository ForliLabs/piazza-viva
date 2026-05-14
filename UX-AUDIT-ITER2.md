# UX Audit — Iteration 2

## Scope
Focused on the flows requested for this pass: event creation, organizer dashboard, ticketing, map, calendar, and admin moderation.

## Executive summary
Iteration 2 surfaced a second wave of UX issues concentrated around misleading access states, weak mobile navigation for organizers, fragile post-booking feedback, and interaction-heavy views that felt brittle under real usage. All actionable findings from this pass were implemented.

### Final status
- Critical fixed: 2
- High-impact fixed: 4
- Open P0/P1 items from this pass: 0

## Findings

### 1. Event creation still felt misleading for non-organizers
**Areas:** `src/app/events/create/page.tsx`, `src/components/create-event-form.tsx`, `src/components/event-edit-form.tsx`

**Issue:** Non-organizers could still end up on a creation flow that looked available but was not actually publishable, and organizers could not express an event end time cleanly.

**Fix applied:**
- The create page now gates access with a guided organizer/admin CTA instead of a misleading form.
- Event forms now support `endDate` / end time.
- Organizer identity is now derived server-side instead of coming from the client.

**Status:** fixed.

### 2. Organizer dashboard navigation broke down on mobile
**Areas:** `src/app/dashboard/layout.tsx`, `src/components/dashboard-nav.tsx`

**Issue:** Organizer tools were easy to reach on desktop but lacked a dedicated dashboard navigation pattern on smaller screens.

**Fix applied:**
- Added a shared dashboard layout.
- Added active-state desktop sidebar and mobile horizontal nav for organizer and attendee dashboard routes.
- Added clearer return-to-site affordances.

**Status:** fixed.

### 3. Dashboard status language was inconsistent
**Areas:** `src/app/dashboard/page.tsx`, `src/app/dashboard/events/page.tsx`

**Issue:** Event cards could collapse rejected/cancelled states into the same generic messaging, making moderation outcomes harder to understand.

**Fix applied:**
- Dashboard badges now distinguish published, draft, rejected, cancelled, and past states consistently.

**Status:** fixed.

### 4. Ticket confirmation was not scannable enough after booking
**Areas:** `src/components/ticket-form.tsx`

**Issue:** The confirmation state emphasized raw text more than a real check-in artifact, increasing friction at the venue entrance.

**Fix applied:**
- Ticket confirmation now renders a real QR image alongside the raw code.
- Users can still copy the code manually as a fallback.
- Confirmation messaging better explains what to present at entry.

**Status:** fixed.

### 5. Calendar browsing was locked to “now” and lacked stronger semantics
**Areas:** `src/app/calendar/page.tsx`

**Issue:** Users could not easily inspect other months, and the grid did not communicate enough structure to assistive tech.

**Fix applied:**
- Added month query support (`?month=YYYY-MM`).
- Added previous/next month navigation.
- Added stronger ARIA grid semantics.

**Status:** fixed.

### 6. Event map reinitialized too aggressively and failed unclearly
**Areas:** `src/components/event-map.tsx`

**Issue:** Filter changes rebuilt the map too often, and CDN failures degraded the experience without a useful fallback.

**Fix applied:**
- Leaflet now initializes once and refreshes markers separately.
- Bounds fitting is handled on updates.
- A visible error state is shown when the map library cannot load.

**Status:** fixed.

### 7. Admin moderation lacked strong feedback loops
**Areas:** `src/app/admin/layout.tsx`, `src/components/admin-nav.tsx`, `src/app/admin/queue/actions.tsx`, `src/app/admin/events/actions.tsx`, `src/app/admin/queue/page.tsx`

**Issue:** Moderation actions and navigation were better than before but still too easy to lose on mobile and too quiet when actions failed.

**Fix applied:**
- Added active admin navigation with a mobile strip.
- Added success/error toast feedback for moderation actions.
- Added direct preview links from the moderation queue.

**Status:** fixed.

## Validation
- `npm run test:run` ✅ (162 tests)
- `npm run typecheck` ✅
- `npm run build` ✅
- Targeted ESLint on touched files ✅

## Notes
- Full-repo `npm run lint` still reports pre-existing unrelated issues outside the scope of this iteration.
- Next.js still emits the pre-existing `middleware` → `proxy` deprecation warning during build.

## Conclusion
All UX findings identified in the iteration-2 audit pass were implemented and revalidated without creating a commit.
