# Changelog

All notable changes to this project will be documented in this file.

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
