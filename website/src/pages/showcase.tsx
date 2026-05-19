import React from 'react';
import Layout from '@theme/Layout';
import Link from '@docusaurus/Link';

const examples = [
  {
    title: 'Forlì — launch city',
    city: 'Forlì',
    description:
      'The first PiazzaViva deployment. ~50 seeded events, 15 venues, full ticketing.',
    badge: 'Live',
    href: 'https://piazzaviva.it',
  },
  {
    title: 'Musei San Domenico',
    city: 'Forlì',
    description:
      '100,000 annual visitors — ticketing and discovery integrated with PiazzaViva.',
    badge: 'Partner',
    href: 'https://piazzaviva.it',
  },
  {
    title: 'UniBO Forlì campus',
    city: 'Forlì',
    description:
      '6,000+ students. Career fairs, thesis defenses, AVIS festivals — all in one feed.',
    badge: 'Partner',
    href: 'https://piazzaviva.it',
  },
  {
    title: '"Cara Forlì" liscio festival',
    city: 'Forlì',
    description:
      'Regional folk festival with €52K in funding. Dedicated ticketing through PiazzaViva.',
    badge: 'Coming soon',
    href: 'https://piazzaviva.it',
  },
];

export default function Showcase() {
  return (
    <Layout
      title="Showcase"
      description="Real cities, venues, and organizers using PiazzaViva.">
      <main className="container margin-vert--xl">
        <h1 style={{fontSize: '2.5rem', letterSpacing: '-0.02em'}}>Showcase</h1>
        <p style={{fontSize: '1.15rem', color: 'var(--ifm-color-emphasis-700)', maxWidth: '40rem'}}>
          PiazzaViva launched in Forlì in 2025. These are the partners, venues,
          and events live on the platform today.
        </p>

        <div className="pv-grid" style={{marginTop: '2rem'}}>
          {examples.map((e) => (
            <Link key={e.title} href={e.href} className="pv-card">
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem'}}>
                <span style={{fontSize: '0.8rem', color: 'var(--ifm-color-emphasis-600)', textTransform: 'uppercase', letterSpacing: '0.05em'}}>
                  {e.city}
                </span>
                <span style={{
                  fontSize: '0.7rem',
                  padding: '0.15rem 0.5rem',
                  borderRadius: '999px',
                  background: 'var(--pv-gradient-soft)',
                  color: 'var(--ifm-color-primary)',
                  fontWeight: 600,
                }}>
                  {e.badge}
                </span>
              </div>
              <div className="pv-card__title">{e.title}</div>
              <p className="pv-card__desc">{e.description}</p>
            </Link>
          ))}
        </div>

        <div style={{marginTop: '4rem', padding: '2.5rem', borderRadius: '16px', background: 'var(--pv-gradient-soft)', textAlign: 'center'}}>
          <h2 style={{margin: '0 0 0.75rem', letterSpacing: '-0.01em'}}>Bring PiazzaViva to your city</h2>
          <p style={{maxWidth: '36rem', margin: '0 auto 1.5rem', color: 'var(--ifm-color-emphasis-800)'}}>
            We're partnering with cities, venues, and event organizers across Italy.
            If you want PiazzaViva for your city, get in touch.
          </p>
          <Link className="pv-cta" href="mailto:hello@piazzaviva.it">
            hello@piazzaviva.it →
          </Link>
        </div>
      </main>
    </Layout>
  );
}
