# UI Coverage Audit — PiazzaViva

Generated: 2026-05-19 09:48 +02:00 baseline snapshot · updated 2026-05-20 11:20 +02:00 after deferred UX remediation

## Executive summary

- **55 features audited** across discovery, accounts, participation, organizer, admin, demand, and hidden platform capabilities.
- **Coverage counts:** **40 `[COVERED]`**, **7 `[PARTIAL]`**, **4 `[MISSING]`**, **4 `[HIDDEN]`**.
- **Critical blockers:** ticket checkout still lacks explicit return-state feedback, organizers still miss a dedicated in-product check-in workspace, payout/Stripe flows remain hard to discover, and some growth/admin capabilities stay largely hidden.
- **Fastest wins with user impact:** payment return banner, organizer QR check-in workspace, payout visibility, and the remaining hidden growth/admin affordances.
- **Deferred remediation now shipped:** recurring-series management, moderation rejection reasons, photo contribution UI, notification preferences, and venue/verification self-service flows.

---

## Deferred remediation update — 2026-05-20

- **Recurring series management:** organizers can now configure recurrence from create/edit flows, persist series metadata, and update future instances from the selected anchor event.
- **Moderation rejection reasons:** admins can now capture a rejection category + note, and organizers see the explanation directly in dashboard summary, event list, and event workspace.
- **Photo contribution UI:** the memory page now renders real photo cards, attendee uploads, and post-event contribution feedback while the API regenerates memory highlights after each upload.
- **Notification preferences:** profile now exposes per-category channel controls, browser push setup state, and a direct path from the notification bell to the settings surface.
- **Venue + verification self-service:** organizers can submit verification requests from profile, review moderation notes/history, claim venues, and update approved venue metadata/availability from the venue detail page.

---

## Phase 1 — Feature Inventory

### 1. Platform shell & discovery
1. Global header/footer/mobile navigation shell (home, events, map, calendar, feed, demand, venues, create).
2. Home hero, featured events, weekend picks, category showcases, digest, and recommendations.
3. Global search surfaces: inline search, mobile search sheet, command palette quick navigation.
4. Events index with category/date filters, search query, list/map toggle, sorting, and empty states.
5. Active filter chips and removable filter state.
6. Monthly calendar view with desktop grid and mobile agenda fallback.
7. Full map exploration page.
8. Venue discovery search / matching.
9. Venue detail page.
10. Public organizer profile page.

### 2. Accounts & onboarding
11. Email/password login.
12. Standard user registration.
13. Organizer registration and organizer join landing funnel.
14. First-run assistant / interest picker for guests and signed-in users.
15. Profile completion progress.
16. Profile edit form (name, bio, interests).
17. Personal dashboard summary.
18. Notification bell / inbox preview.
19. Notification preferences / push subscriptions.

### 3. Event participation & social
20. RSVP states: `Partecipo` / `Mi interessa`.
21. RSVP visibility + group-size preferences.
22. Visible attendee roster (`Chi partecipa`).
23. Comment thread and replies.
24. Event sharing.
25. Add to calendar.
26. Follow organizer / user / venue.
27. Social feed.
28. Ticket reservation / ticket purchase form.
29. Paid checkout return handling.
30. Personal ticket history / booking management.
31. Sold-out waitlist enrollment.
32. Waitlist notifications / claim follow-up.
33. Offline queue / sync indicator.

### 4. Post-event memory & live state
34. Event memory page.
35. Photo highlights / attendee photo contribution.
36. Live status / near-full signals.

### 5. Organizer workflows
37. Organizer landing / benefits page.
38. Create event flow.
39. Event edit / duplicate / cancel flow.
40. Organizer dashboard event list / status overview.
41. Organizer analytics dashboard.
42. Ticket export CSV.
43. Ticket check-in / attendee ops workspace.
44. Recurrence / series management UI.
45. Stripe Connect / payout self-service UI.
46. Venue intelligence / claim / matching self-service.
47. Embed / public feed capabilities.

### 6. Admin & moderation
48. Admin overview dashboard.
49. Admin events management table.
50. Moderation queue approve/reject flow.
51. Admin user management.
52. Admin ops tools: AI, jobs, sources, health, verifications.

### 7. Demand, recommendations, and hidden platform systems
53. Demand board request creation.
54. Demand upvotes and pledges.
55. Digest subscriptions, event reports, organizer verification, scraped-source ingestion, and other backend-led growth features.

---

## Phase 2 — UI Coverage Mapping

| # | Feature | Domain | UI Status | Notes |
| --- | --- | --- | --- | --- |
| 1 | Global header/footer/mobile navigation shell | Discovery | [COVERED] | `src/app/layout.tsx`, `src/components/header-nav-links.tsx`, `src/components/bottom-nav.tsx`. |
| 2 | Home hero, featured/weekend picks, digest, recommendations | Discovery | [COVERED] | `src/app/page.tsx`. |
| 3 | Inline search, mobile search sheet, command palette | Discovery | [COVERED] | Search works in header/list; command palette exists but is low-discoverability. |
| 4 | Events index filters, search, list/map toggle, sort | Discovery | [COVERED] | `src/app/events/page.tsx`. |
| 5 | Active filter chips and removable filter state | Discovery | [PARTIAL] | Functionally present, but semantics for disabled/muted chips are weak for assistive tech. |
| 6 | Monthly calendar view | Discovery | [COVERED] | `src/app/calendar/page.tsx`. |
| 7 | Full map exploration | Discovery | [COVERED] | `src/app/map/page.tsx`. |
| 8 | Venue discovery search / matching | Discovery | [COVERED] | `src/app/venues/page.tsx`. |
| 9 | Venue detail page | Discovery | [COVERED] | `src/app/venues/[slug]/page.tsx`. |
| 10 | Public organizer profile page | Discovery | [COVERED] | `src/app/organizers/[id]/page.tsx`. |
| 11 | Email/password login | Accounts | [COVERED] | `src/app/auth/login/page.tsx`. |
| 12 | Standard user registration | Accounts | [COVERED] | `src/app/auth/register/page.tsx`. |
| 13 | Organizer registration and join funnel | Accounts | [COVERED] | `src/app/organizers/join/page.tsx`, organizer register variant. |
| 14 | First-run assistant / interest picker | Accounts | [COVERED] | `src/components/first-run-assistant.tsx`. |
| 15 | Profile completion progress | Accounts | [COVERED] | `src/app/profile/page.tsx`, `src/components/profile-progress.tsx`. |
| 16 | Profile edit form | Accounts | [COVERED] | `src/components/profile-form.tsx`. |
| 17 | Personal dashboard summary | Accounts | [COVERED] | `src/app/dashboard/page.tsx`. |
| 18 | Notification bell / inbox preview | Accounts | [PARTIAL] | Bell is rendered only when notifications exist; no dedicated inbox/settings surface. |
| 19 | Notification preferences / push subscriptions | Accounts | [COVERED] | `src/app/profile/page.tsx`, `src/components/notification-preferences-panel.tsx`, `/api/notifications/preferences`; browser push UI is env-aware and links from the bell. |
| 20 | RSVP states: `Partecipo` / `Mi interessa` | Participation | [COVERED] | `src/components/event-actions.tsx`. |
| 21 | RSVP visibility + group-size preferences | Participation | [COVERED] | Present after choosing `Partecipo`. |
| 22 | Visible attendee roster | Participation | [COVERED] | `src/components/whos-going.tsx` on event detail. |
| 23 | Comment thread and replies | Participation | [COVERED] | `src/components/comment-thread.tsx`. |
| 24 | Event sharing | Participation | [COVERED] | `src/components/share-buttons.tsx`. |
| 25 | Add to calendar | Participation | [COVERED] | `src/components/add-to-calendar.tsx`. |
| 26 | Follow organizer / user / venue | Participation | [COVERED] | `src/components/follow-button.tsx`, feed suggestions. |
| 27 | Social feed | Participation | [COVERED] | `src/app/feed/page.tsx`. |
| 28 | Ticket reservation / ticket purchase form | Participation | [PARTIAL] | Works for free and paid flows, but downstream management is missing. |
| 29 | Paid checkout return handling | Participation | [MISSING] | `/api/checkout` redirects back with `payment=success|cancelled`, but event page ignores those params. |
| 30 | Personal ticket history / booking management | Participation | [MISSING] | API exists via `/api/tickets`; profile/dashboard do not surface it. |
| 31 | Sold-out waitlist enrollment | Participation | [MISSING] | `WaitlistButton` exists, but event detail never renders it. |
| 32 | Waitlist notifications / claim follow-up | Participation | [HIDDEN] | Backend notification logic exists without any visible claim UX. |
| 33 | Offline queue / sync indicator | Participation | [HIDDEN] | Global component exists, but it is a background affordance rather than an intentional UI destination. |
| 34 | Event memory page | Memory | [COVERED] | Memory card now includes live highlights plus a dedicated community contribution surface. |
| 35 | Photo highlights / attendee photo contribution | Memory | [COVERED] | `src/app/events/[id]/memory/page.tsx`, `src/components/memory-photo-contributions.tsx`, `/api/events/[id]/photos`. |
| 36 | Live status / near-full signals | Memory | [COVERED] | `src/components/live-event-status.tsx`. |
| 37 | Organizer landing / benefits page | Organizer | [COVERED] | `src/app/organizers/join/page.tsx`. |
| 38 | Create event flow | Organizer | [COVERED] | `src/app/events/create/page.tsx`, `src/components/create-event-form.tsx`. |
| 39 | Event edit / duplicate / cancel flow | Organizer | [COVERED] | `src/app/dashboard/events/[id]/page.tsx`, `src/components/event-edit-form.tsx`. |
| 40 | Organizer dashboard event list / status overview | Organizer | [COVERED] | `src/app/dashboard/events/page.tsx`, `src/app/dashboard/page.tsx`. |
| 41 | Organizer analytics dashboard | Organizer | [COVERED] | `src/app/dashboard/analytics/page.tsx`. |
| 42 | Ticket export CSV | Organizer | [COVERED] | Export button exists in event edit page. |
| 43 | Ticket check-in / attendee ops workspace | Organizer | [MISSING] | Backend supports ticket lookup/check-in; no organizer UI surface. |
| 44 | Recurrence / series management UI | Organizer | [COVERED] | `src/components/recurrence-settings.tsx`, create/edit forms, event detail recurrence copy, and series sync route handling. |
| 45 | Stripe Connect / payout self-service UI | Organizer | [PARTIAL] | Backing libraries/components exist, but no obvious organizer route from the main nav/dashboard. |
| 46 | Venue intelligence / claim / matching self-service | Organizer | [COVERED] | Matching remains on `/venues`; claim + approved venue management now surface directly on the venue detail page. |
| 47 | Embed / public feed capabilities | Organizer | [HIDDEN] | Public/embed APIs exist; discovery in organizer UI is absent. |
| 48 | Admin overview dashboard | Admin | [COVERED] | `src/app/admin/page.tsx`. |
| 49 | Admin events management table | Admin | [COVERED] | `src/app/admin/events/page.tsx`. |
| 50 | Moderation queue approve/reject flow | Admin | [PARTIAL] | Rejection category/note and organizer-facing explanation now exist; explicit appeal/resubmit UX is still manual. |
| 51 | Admin user management | Admin | [COVERED] | `src/app/admin/users/page.tsx`. |
| 52 | Admin ops tools: AI, jobs, sources, health, verifications | Admin | [HIDDEN] | Present as internal tooling, not a broad UX surface. |
| 53 | Demand board request creation | Growth | [COVERED] | `src/app/demand/page.tsx`, `src/components/demand-board.tsx`. |
| 54 | Demand upvotes and pledges | Growth | [COVERED] | `src/components/demand-board.tsx`. |
| 55 | Digest subscriptions, event reports, organizer verification, scraper-led growth features | Growth | [PARTIAL] | Organizer verification is now self-serve from profile; digest/reporting/scraper-led growth surfaces remain mostly backend-led. |

---

## Phase 3 — UX Quality Assessment

### Discoverability
- **[CRITICAL] Sold-out recovery is invisible.** A waitlist component and backend exist, but the event detail page never exposes them. Users only discover sell-out by failing at ticket creation.
- **[MAJOR] Ticket lifecycle disappears after checkout.** Users can buy or reserve a ticket, but there is no obvious place to retrieve, cancel, or review bookings later.
- **[MAJOR] Organizer operational tools are split and partially hidden.** Export exists, but attendee check-in and payout/Stripe operations are not discoverable from the main organizer workflow.
- **[MINOR] Notification controls are now discoverable, but the inbox remains lightweight.** Profile exposes per-category preferences and browser push state, while the bell still behaves like a compact preview rather than a full destination.
- **[MINOR] Command palette is powerful but low-discoverability.** Desktop hint exists, but the feature is not taught anywhere beyond the button/keyboard shortcut.

### Feedback
- **[CRITICAL] Checkout return states have no explicit UI feedback.** Paid events redirect back with `payment=success` or `payment=cancelled`, but the event page renders the same UI as before.
- **[MAJOR] Waitlist actions have weak error/success feedback.** The current component silently ignores auth failures and exposes only minimal loading text.
- **[MINOR] Moderation feedback is materially clearer, but resubmission remains manual.** Organizers now receive rejection notes in dashboard surfaces, yet there is still no dedicated appeal/resubmit workflow.
- **[MINOR] Empty states are strong in browsing flows, weaker in ticket-specific flows.** Profile/dashboard show saved events well but not bookings.

### Consistency
- **[MAJOR] Filters mix interactive and non-interactive pills without equivalent semantics.** Zero-result pills become `span` elements with `aria-hidden`, making state inconsistent between visual and assistive experiences.
- **[MINOR] Status communication varies by area.** Dashboard/admin/event detail use different labels, colors, and wording for similar states.
- **[MINOR] Some newer utilities (command palette, mobile search sheet) have stronger accessibility/focus patterns than older overlays (notification bell), leading to uneven UX quality.

### Accessibility
- **[MAJOR] Filter controls hide information from screen readers.** Zero-result pills and counts are visually present but semantically hidden.
- **[MAJOR] Waitlist/ticket edge states are not narrated well.** There is no aria-live feedback for join/leave outcomes or sold-out recovery guidance.
- **[MAJOR] Notification and dropdown patterns rely on lightweight toggle logic instead of full dialog/menu management.** This is less robust than the command palette/mobile search patterns.
- **[MINOR] Several status surfaces rely on color/emoji first, text second.** Meaning is still present, but the pattern is inconsistent.

### Edge cases
- **[CRITICAL] Sold-out events still present the booking form until the server rejects the request.** This causes avoidable frustration and retries.
- **[CRITICAL] Paid success/cancel flows have no reconciliation on return.** A user can be unsure whether the ticket exists, whether payment failed, or where to find the booking.
- **[MAJOR] Post-purchase management is missing for authenticated users.** Cancellation, QR retrieval, and check-in state are backend-supported but not visible.
- **[MINOR] Series editing now exists, but preserving intentional per-instance exceptions may need a later refinement.** The current UX focuses on authoring and future-series sync from an anchor event.
- **[MINOR] Memory contribution is now visible, but the broader post-event storytelling loop still depends on strong community participation.** The upload/gallery path exists and refreshes memory highlights after new photos.

---

## Phase 4 — Remediation Plan

| What | Where | Pattern | Effort |
| --- | --- | --- | --- |
| Surface sold-out state + waitlist CTA on event detail | `src/app/events/[id]/page.tsx`, `src/components/waitlist-button.tsx`, `src/lib/waitlist.ts` | Detect capacity server-side, replace failed-only flow with proactive sold-out card, auth-aware join/leave feedback, aria-live status | S |
| Add payment return banners and purchase-state recovery | `src/app/events/[id]/page.tsx`, `src/components/ticket-form.tsx` | Read `searchParams`, show success/cancel banners, deep-link to booking center, optionally hydrate purchased ticket by id | S |
| Build personal ticket center with cancel/manage affordances | `src/app/profile/page.tsx`, new ticket list component, `/api/tickets` | Server-rendered bookings list + client cancel/reload action + empty state | M |
| Add organizer QR check-in workspace next to export/stats | `src/app/dashboard/events/[id]/page.tsx`, new organizer ticket ops component | Input QR/manual code, lookup ticket, confirm attendee, refresh stats | M |
| Fix filter semantics and assistive labels | `src/app/events/page.tsx` | Fieldset/group labels, non-interactive pills with `aria-disabled`, better count narration and chip labels | XS |
| Explain rejected/draft states to organizers | `src/app/dashboard/page.tsx`, `src/app/dashboard/events/page.tsx` | Inline guidance card with moderation note, status copy, and edit CTA | S · **DONE 2026-05-20** |
| Expose notification preferences in profile | `src/app/profile/page.tsx`, `/api/notifications/preferences` | Per-category channel toggles + browser push setup state | M · **DONE 2026-05-20** |
| Surface photo contribution after events | memory page + `/api/events/[id]/photos` | Upload/gallery strip, post-event gating, memory regeneration after publish | M · **DONE 2026-05-20** |
| Add recurrence authoring/editing controls | create/edit forms | Progressive disclosure for recurring schedule, series name, and future-sync editing | L · **DONE 2026-05-20** |
| Capture rejection reasons and organizer guidance in moderation | admin queue + dashboard | Rejection category, organizer-visible reason, and correction guidance | M · **DONE 2026-05-20** |
| Expose venue claim + organizer verification self-service | venue detail + profile + venue/verification APIs | Claim CTA, approved venue metadata editing, verification upload/history | L · **DONE 2026-05-20** |
| Make payout/Stripe flows visible from organizer dashboard | dashboard/profile | “Pagamenti e payout” entry point with status badges | S |
| Document non-goals / deferrals | audit report + final summary | Keep remaining hidden areas explicit to avoid ambiguous delivery expectations | XS |

---

## Phase 5 — Priority Stack Rank

### Ranked backlog (impact × severity desc, ties by effort asc)

| Rank | Item | Impact | Severity | Effort | Why now |
| --- | --- | --- | --- | --- | --- |
| 1 | Surface sold-out state + waitlist CTA | High | [CRITICAL] | S | Fixes a broken core purchase path with existing backend support. |
| 2 | Add payment return banners / booking recovery | High | [CRITICAL] | S | Removes ambiguity after paid checkout and reduces support risk. |
| 3 | Build profile ticket center | High | [CRITICAL] | M | Gives users a persistent place to recover and manage bookings. |
| 4 | Add organizer QR check-in workspace | High | [MAJOR] | M | Unlocks an existing backend capability in the core organizer flow. |
| 5 | Fix filter semantics and assistive labels | Medium | [MAJOR] | XS | High confidence accessibility win with minimal scope. |
| 6 | Make payout/Stripe flows visible | Medium | [PARTIAL] | S | Improves organizer self-service and revenue operations. |
| 7 | Expose hidden growth/admin capabilities | Low | [MINOR] | L | Better after core participation/organizer flows are stabilized. |

### Top 5 Quick Wins

1. **Render the waitlist when an event is sold out** instead of making users fail through the ticket form.
2. **Show a return banner for `payment=success` / `payment=cancelled`** on the event page.
3. **Add a “I tuoi biglietti” section to Profile** with QR/code/status and cancel action.
4. **Embed a QR/manual-code check-in panel in the organizer event workspace** next to export/statistics.
5. **Fix filter accessibility semantics** (`aria-disabled`, better labels, narrated counts, clearer chip actions).

### Recommended Phase B delivery boundary

- **Must ship:** ranks 1–5.
- **Should ship if green:** rank 6 and any part of rank 7 that is already backed by existing routes/components.
- **Document deferred:** payout visibility and the broader hidden growth/admin capabilities that still lack a discoverable product surface.
