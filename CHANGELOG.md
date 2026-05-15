# Changelog

All notable changes to this project will be documented in this file.

## [Iteration 4] - 2026-05-15

### Changed
- Deferred non-critical client widgets behind lazy-loaded layout performance wrappers to trim initial page work.
- Replaced heavy image rendering paths with optimized `next/image` usage on event cards and upload previews.
- Switched upload previews from base64 FileReader blobs to revocable object URLs for lower memory usage during edits.

## [Iteration 3] - 2026-05-15

### Added
- Shared password policy helpers with UI-friendly rule states and unit coverage.
- Same-origin request validation tests for sensitive API mutations.

### Changed
- Hardened auth and profile API routes with origin checks, safer input handling, and stricter registration validation.
- Upgraded registration with organizer-role onboarding, stronger password guidance, and secure autocomplete defaults.
- Added session refresh and active-session capping to improve long-lived auth safety.

## [Iteration 2] - 2026-05-15

### Added
- A keyboard-first command palette with quick navigation, event search, and shortcut support (`⌘/Ctrl+K` or `/`).
- Unit coverage for command palette command generation and filtering.

### Changed
- Integrated the command palette into the global header for both desktop and mobile users.
- Improved account-menu accessibility with menu semantics, outside-click dismissal, and keyboard escape handling.

## [Iteration 1] - 2026-05-15

### Added
- Root-level loading fallback plus route loading states for the main discovery, social, dashboard, map, and profile experiences.
- Repository hygiene files: `LICENSE`, `.editorconfig`, and this changelog.
- Route-specific error boundaries for the agenda, map, feed, dashboard, profile, and event detail pages.

### Changed
- Updated segment error handling to log route failures and support retryable recovery.
- Renamed `middleware` to `proxy` for Next.js 16 compatibility.

### Fixed
- Resolved React hook lint violations in interactive components and scraper module import issues.
