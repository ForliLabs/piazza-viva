# UX Audit — PiazzaViva

Reviewed the user-facing pages and shared UI components in `src/app` and `src/components`.

## Critical

### 1. Mobile navigation hid core destinations
- **Areas:** `src/app/layout.tsx`, `src/components/bottom-nav.tsx`, mobile-only navigation flow
- **Issue:** On small screens, users could not easily discover Feed, Demand, Venue, Calendar, profile/login, or role-based destinations.
- **Impact:** Navigation and first-run discovery broke on the most constrained viewport.

### 2. First-run path was unclear
- **Areas:** `src/app/page.tsx`, `src/app/auth/register/page.tsx`, `src/app/profile/page.tsx`, onboarding components/routes
- **Issue:** The product lacked a guided path from landing page → account creation → interest selection → saved events.
- **Impact:** New users had little guidance on how to get value quickly.

## High-impact

### 3. Search was not an accessible combobox
- **Areas:** `src/components/search-bar.tsx`
- **Issue:** Search results were keyboard navigable but lacked combobox/listbox semantics, live announcements, and robust empty/error handling.
- **Impact:** Keyboard and assistive-technology users had a degraded discovery flow.

### 4. Core workflows had weak feedback and validation
- **Areas:** `src/components/create-event-form.tsx`, `src/components/profile-form.tsx`, `src/components/ticket-form.tsx`, `src/components/event-actions.tsx`, auth forms
- **Issue:** Forms relied on generic errors, had limited field-level guidance, and key actions often failed silently or with weak feedback.
- **Impact:** Publishing, booking, logging in, profile editing, and attendance updates felt brittle.

### 5. Empty and error states were inconsistent
- **Areas:** events listing, feed, profile, dashboard, comments, who’s-going, route segments
- **Issue:** Several surfaces used ad-hoc empty states or none at all, and important route segments lacked dedicated nested error boundaries.
- **Impact:** Failures and no-data cases felt abrupt and confusing.

## Polish

### 6. Loading states were too generic
- **Areas:** `src/components/loading-skeletons.tsx`, route `loading.tsx` files
- **Issue:** Existing skeletons did not match page density or hierarchy, especially for detail, profile, feed, demand, and map experiences.
- **Impact:** The app felt less polished during navigation and refreshes.

### 7. Visual rhythm and onboarding copy needed stronger consistency
- **Areas:** home, auth, profile, dashboard, feed
- **Issue:** Core entry points did not consistently explain “what to do next”, and supporting copy/spacing varied across key flows.
- **Impact:** The product looked good, but the experience was less guided than the visual quality suggested.

## Implementation priorities
- **P0:** Mobile navigation, first-run onboarding, search accessibility
- **P1:** Validation, toasts, workflow feedback, route error boundaries
- **P2:** Empty states, page-specific skeletons
- **P3:** Copy, spacing, and onboarding polish across entry points
