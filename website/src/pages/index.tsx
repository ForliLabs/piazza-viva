import React, {type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';

import styles from './index.module.css';

const features = [
  {
    icon: '🗺️',
    title: 'Discovery built for cities',
    text:
      'Every event in your city — concerts, markets, festivals, university talks — on a map, a calendar, and a feed. Filter by category, date, price, or vibe.',
  },
  {
    icon: '🎟️',
    title: 'Built-in ticketing',
    text:
      'Free RSVPs or paid tickets via Stripe Connect. Signed QR codes that scan at the door, even offline. 2–5% commission.',
  },
  {
    icon: '🤖',
    title: 'AI that helps, never blocks',
    text:
      'OpenAI-powered classification, search, and translation — with deterministic fallbacks so the platform never breaks when the LLM does.',
  },
  {
    icon: '🔌',
    title: 'Public REST API + embed',
    text:
      'Read-only API with API-key auth and a one-line iframe widget. Drop PiazzaViva listings on any website in 30 seconds.',
  },
  {
    icon: '🏛️',
    title: 'Civic & community-aware',
    text:
      'Venue claim flow, organizer verification tiers, citizen reports, and demand-driven event requests. The platform a Comune actually wants to partner with.',
  },
  {
    icon: '⚡',
    title: 'Production-ready',
    text:
      'Next.js 16 + Turso + Stripe. Structured logging, rate limits, CSRF, push notifications. 150+ unit tests. Deploy in an afternoon.',
  },
];

const codeSnippet = `# 1. Clone & install
git clone https://github.com/ForliLabs/piazza-viva.git
cd piazza-viva && npm ci

# 2. Bootstrap the database
npx prisma generate && npx prisma db push
npx tsx prisma/seed.ts

# 3. Run it
npm run dev   # → http://localhost:3000`;

function Hero() {
  return (
    <header className={styles.hero}>
      <div className={styles.heroOrb} aria-hidden />
      <div className={styles.heroOrb2} aria-hidden />
      <div className="container">
        <div className={styles.heroInner}>
          <div className={styles.heroBadge}>
            <span>✨</span> Open source · Built in Forlì
          </div>
          <Heading as="h1" className={styles.heroTitle}>
            The events platform Italian cities have been{' '}
            <span className={styles.heroGradient}>missing.</span>
          </Heading>
          <p className={styles.heroSubtitle}>
            PiazzaViva aggregates every public event in your city — concerts,
            festivals, exhibitions, university talks, civic meetings — into one
            beautiful platform with built-in ticketing and a public API.
          </p>
          <div className={styles.heroCtas}>
            <Link className="pv-cta" to="/docs/getting-started/quick-start">
              Get started in 5 min →
            </Link>
            <Link
              className="pv-cta pv-cta--ghost"
              to="https://github.com/ForliLabs/piazza-viva">
              ⭐ Star on GitHub
            </Link>
          </div>
          <div className={styles.heroBadges}>
            <img alt="License" src="https://img.shields.io/badge/license-source--available-7c3aed?style=flat-square" />
            <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs" />
            <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript&logoColor=white" />
            <img alt="Prisma" src="https://img.shields.io/badge/Prisma-7.8-2D3748?style=flat-square&logo=prisma" />
            <img alt="Stripe" src="https://img.shields.io/badge/Stripe-Connect-635bff?style=flat-square&logo=stripe&logoColor=white" />
          </div>
        </div>
        <div className={styles.heroCode}>
          <div className={styles.codeWindow}>
            <div className={styles.codeChrome}>
              <span /><span /><span />
              <span className={styles.codeTitle}>terminal — bash</span>
            </div>
            <pre className={styles.codeBlock}><code>{codeSnippet}</code></pre>
          </div>
        </div>
      </div>
    </header>
  );
}

function Features() {
  return (
    <section className={styles.section}>
      <div className="container">
        <h2 className={styles.sectionTitle}>Everything a city needs, in one app</h2>
        <p className={styles.sectionLede}>
          From discovery to door check-in, PiazzaViva ships with the features
          your residents, organizers, and Comune actually use.
        </p>
        <div className="pv-grid">
          {features.map((f) => (
            <div key={f.title} className="pv-card">
              <div className="pv-card__icon">{f.icon}</div>
              <div className="pv-card__title">{f.title}</div>
              <p className="pv-card__desc">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Stats() {
  const stats = [
    {n: '70+', label: 'shipped features'},
    {n: '67', label: 'API routes'},
    {n: '22', label: 'data models'},
    {n: '150+', label: 'unit tests'},
    {n: '<5%', label: 'commission'},
    {n: '€500', label: 'MVP cost'},
  ];
  return (
    <section className={styles.statsSection}>
      <div className="container">
        <div className={styles.stats}>
          {stats.map((s) => (
            <div key={s.label} className={styles.stat}>
              <div className={styles.statN}>{s.n}</div>
              <div className={styles.statLabel}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Architecture() {
  return (
    <section className={styles.section}>
      <div className="container">
        <h2 className={styles.sectionTitle}>One process, every feature</h2>
        <p className={styles.sectionLede}>
          A single Next.js 16 app. Pure lib modules, an in-process event bus,
          and one Prisma schema across SQLite (dev) and Turso (prod).
        </p>
        <div className={styles.archDiagram}>
          <div className={styles.archCol}>
            <div className={styles.archTitle}>Edge</div>
            <div className={styles.archBox}>middleware.ts<br/><small>security · CORS · rate limit</small></div>
          </div>
          <div className={styles.archArrow}>→</div>
          <div className={styles.archCol}>
            <div className={styles.archTitle}>App Router</div>
            <div className={styles.archBox}>25 pages<br/><small>SSR + Client</small></div>
            <div className={styles.archBox}>67 API routes<br/><small>events · tickets · webhooks</small></div>
          </div>
          <div className={styles.archArrow}>→</div>
          <div className={styles.archCol}>
            <div className={styles.archTitle}>lib/</div>
            <div className={styles.archBox}>35 modules<br/><small>pure, testable</small></div>
            <div className={styles.archBox}>Event bus<br/><small>decoupled side effects</small></div>
          </div>
          <div className={styles.archArrow}>→</div>
          <div className={styles.archCol}>
            <div className={styles.archTitle}>Data</div>
            <div className={styles.archBox}>Prisma<br/><small>22 models</small></div>
            <div className={styles.archBox}>Turso · LibSQL<br/><small>Paris edge</small></div>
          </div>
        </div>
        <p className={styles.archCaption}>
          <Link to="/docs/concepts/architecture">Read the architecture deep-dive →</Link>
        </p>
      </div>
    </section>
  );
}

function Audiences() {
  return (
    <section className={styles.section}>
      <div className="container">
        <h2 className={styles.sectionTitle}>Built for the whole city</h2>
        <div className="pv-grid">
          <div className="pv-card">
            <div className="pv-card__icon">🧑‍🎓</div>
            <div className="pv-card__title">For residents & students</div>
            <p className="pv-card__desc">
              Find what's on tonight, this weekend, or three Fridays from now.
              Map view, calendar sync, push reminders. No more FOMO.
            </p>
          </div>
          <div className="pv-card">
            <div className="pv-card__icon">🎤</div>
            <div className="pv-card__title">For organizers</div>
            <p className="pv-card__desc">
              Publish in 60 seconds. Sell tickets with Stripe Connect. Track
              the full funnel from impression to check-in.
            </p>
          </div>
          <div className="pv-card">
            <div className="pv-card__icon">🏛️</div>
            <div className="pv-card__title">For the Comune</div>
            <p className="pv-card__desc">
              The digital cultural strategy you've been asking for. Verified
              municipal tier, embed widget, and aggregated engagement data.
            </p>
          </div>
          <div className="pv-card">
            <div className="pv-card__icon">🤝</div>
            <div className="pv-card__title">For partners</div>
            <p className="pv-card__desc">
              REST API, iframe widget, and webhook integrations. Bring
              PiazzaViva events into your app or website in a single afternoon.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function CallToAction() {
  return (
    <section className={styles.cta}>
      <div className="container">
        <h2 className={styles.ctaTitle}>Ready to bring your city online?</h2>
        <p className={styles.ctaText}>
          Five-minute local install. A documented path to production. A real
          product, not a slide deck.
        </p>
        <div className={styles.heroCtas} style={{justifyContent: 'center'}}>
          <Link className="pv-cta" to="/docs/getting-started/installation">
            Install PiazzaViva →
          </Link>
          <Link className="pv-cta pv-cta--ghost" to="/docs/community/comparison">
            See how we compare
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function Home(): ReactNode {
  return (
    <Layout
      title="PiazzaViva — the hyperlocal events platform"
      description="PiazzaViva is the hyperlocal events platform for Italian cities. Discover, attend, and organize events in Forlì and Romagna in one place.">
      <Hero />
      <Stats />
      <Features />
      <Architecture />
      <Audiences />
      <CallToAction />
    </Layout>
  );
}
