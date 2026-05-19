---
id: changelog
title: Changelog
description: Notable changes by release.
---

# Changelog

PiazzaViva follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) conventions. Once we reach 1.0, we follow [Semantic Versioning](https://semver.org/).

## Unreleased

### Added
- Documentation site (this site) built with Docusaurus.
- Comparison page covering Facebook Events, Eventbrite, Dice, and ForlìToday.
- Multi-city guide and runbook.

### Changed
- N/A

### Fixed
- N/A

## 0.1.0 — 2025-05-15

The initial public preview. Includes:

### Discovery
- Interactive Leaflet map with OpenStreetMap tiles.
- Full-text search with AI-powered natural-language understanding.
- Calendar and feed views with date/category filtering.
- RSS scraper pipeline for ForlìToday, UniBO, and Comune di Forlì.

### Ticketing
- Free RSVP and paid ticketing.
- Stripe Checkout + Stripe Connect Express for organizer payouts.
- Tiered commission rates (2–5%) by verification tier.
- QR codes with offline-validatable signatures.
- Door check-in PWA.

### Marketplace
- Organizer dashboard with analytics.
- Venue intelligence graph with claim flow.
- Public REST API with API-key auth and rate limiting.
- Embeddable iframe widget.

### Platform
- In-process domain event bus.
- Background job queue with exponential retry.
- Multi-channel notification orchestrator (email, push, in-app).
- Structured logging with request IDs.
- Health endpoint, metrics, alert routing.
- 150+ unit tests, Playwright E2E.

### Security
- Session cookies + PBKDF2.
- Sliding-window rate limiting per tier.
- CSRF (HMAC), input sanitization, strict CSP.
- Stripe webhook signature verification.
- Auto-escalation on content reports.

---

> Older internal iterations are documented in `ANALYSIS-ITER2.md` through `ANALYSIS-ITER5.md` at the repo root.
