# PiazzaViva — Launch Playbook 🚀

## Pre-Launch Checklist

### Infrastructure (Week 1-2)
- [ ] **Domain**: Register `piazzaviva.it` and configure DNS
- [ ] **SSL**: Verify HTTPS is active via Vercel
- [ ] **Turso Database**: Create production database in CDG (Paris) region
- [ ] **Environment Variables**: Set all production env vars in Vercel dashboard
- [ ] **Stripe Live Mode**: Upgrade from test mode to live
  - [ ] Complete Stripe identity verification
  - [ ] Configure webhook endpoint: `https://piazzaviva.it/api/webhooks/stripe`
  - [ ] Test a real €1 payment end-to-end
- [ ] **Sentry**: Set up error tracking with SENTRY_DSN
- [ ] **Monitoring**: Configure Slack webhook for alerts

### Data (Week 2-3)
- [ ] **Seed Events**: Run seed script for 50+ real Forlì events
- [ ] **Scraper Sources**: Configure and test all RSS/web scrapers
  - [ ] ForlìToday RSS: verify feed URL is accessible
  - [ ] UniBO campus: test event parsing
  - [ ] Comune di Forlì: test municipal feed
- [ ] **Venues**: Verify 15 real Forlì venues with correct coordinates
- [ ] **Cities**: Ensure Forlì, Cesena, Ravenna, Rimini are seeded
- [ ] **Admin Account**: Create admin@piazzaviva.it account

### Organizer Acquisition (Week 3-4)
- [ ] **5 Launch Organizers**: Onboard minimum 5 real organizers
  - [ ] Comune di Forlì — Ufficio Cultura
  - [ ] Campus Forlì UniBO (club/associazioni)
  - [ ] Pro Loco Forlì
  - [ ] 1 venue/bar (es. Circolo Aurora, Bar Giardino)
  - [ ] 1 associazione culturale
- [ ] **Stripe Connect**: Help each organizer complete KYC onboarding
- [ ] **First Events**: Each organizer publishes at least 1 event
- [ ] **Verification**: Submit and approve verification documents

### Quality (Week 4)
- [ ] **Test Coverage**: All 150+ unit tests pass
- [ ] **Build**: `npm run build` completes without errors
- [ ] **Typecheck**: `npm run typecheck` passes
- [ ] **Lighthouse**: Score ≥ 90 on Performance, Accessibility, SEO
- [ ] **Mobile**: Test on iPhone Safari, Android Chrome
- [ ] **i18n**: Verify Italian translations are complete

## Launch Day

### Morning
1. Deploy final version to Vercel production
2. Run `npx tsx prisma/seed.ts` against Turso production DB
3. Verify all health checks: `https://piazzaviva.it/api/health`
4. Test critical paths:
   - Homepage loads with events
   - Event detail page renders
   - Map shows markers
   - Calendar view works
   - Login/register flow
   - Ticket purchase (test mode first, then live)

### Afternoon
5. Switch Stripe to live mode
6. Publish launch announcement:
   - WhatsApp status + broadcast list
   - Instagram/Facebook post
   - University student groups
7. Send email to launch organizers
8. Monitor error dashboard for first 2 hours

### Evening
9. Review first day metrics:
   - Page views
   - Registrations
   - Events published
   - Error rate
10. Fix any critical issues

## Post-Launch (Week 1-4)

### Week 1
- [ ] Monitor error rate daily (target: < 1%)
- [ ] Respond to organizer support requests within 4 hours
- [ ] Publish 3 social media posts about featured events
- [ ] Fix all P0/P1 bugs within 24 hours

### Week 2
- [ ] Analyze user behavior (top pages, bounce rate, conversion)
- [ ] Onboard 5 more organizers (total: 10)
- [ ] Run first scraper batch and review quality
- [ ] Send first weekly digest email

### Week 3-4
- [ ] Reach 50 active events target
- [ ] First paid ticket sold
- [ ] University semester partnership (if September launch)
- [ ] Local press coverage (ForlìToday, Corriere Romagna)

## Rollback Procedure

If critical issues arise after launch:

1. **Revert Vercel deployment**: Use Vercel dashboard → Deployments → Promote previous
2. **Database**: Turso supports point-in-time recovery
3. **Stripe**: Set Stripe to test mode immediately if payment issues
4. **Communication**: Post status update on social media

## Incident Response

| Severity | Response Time | Examples |
|----------|--------------|---------|
| **P0 (Critical)** | 15 minutes | Payments broken, data loss, security breach |
| **P1 (High)** | 1 hour | Login broken, events not loading, map down |
| **P2 (Medium)** | 4 hours | Search broken, notifications not sending |
| **P3 (Low)** | 24 hours | UI bugs, typos, performance degradation |

## Contacts

| Role | Contact |
|------|---------|
| Technical Lead | admin@piazzaviva.it |
| Stripe Support | dashboard.stripe.com/support |
| Turso Support | turso.tech/support |
| Vercel Support | vercel.com/support |

---

**Remember**: Stop building features. Start shipping product. 🚀
