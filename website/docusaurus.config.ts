import {themes as prismThemes} from 'prism-react-renderer';
import type {Config} from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';

const config: Config = {
  title: 'PiazzaViva',
  tagline: 'The hyperlocal events platform for Italian cities — discover, attend, organize.',
  favicon: 'img/favicon.svg',

  future: {
    v4: true,
  },

  url: 'https://piazzaviva.it',
  baseUrl: '/',

  organizationName: 'ForliLabs',
  projectName: 'piazza-viva',

  onBrokenLinks: 'warn',
  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  themes: [
    '@docusaurus/theme-mermaid',
    [
      require.resolve('@easyops-cn/docusaurus-search-local'),
      {
        hashed: true,
        indexBlog: false,
        docsRouteBasePath: '/docs',
        highlightSearchTermsOnTargetPage: true,
        explicitSearchResultPath: true,
      },
    ],
  ],

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          routeBasePath: 'docs',
          editUrl:
            'https://github.com/ForliLabs/piazza-viva/tree/main/website/',
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
        sitemap: {
          changefreq: 'weekly',
          priority: 0.5,
        },
      } satisfies Preset.Options,
    ],
  ],

  themeConfig: {
    image: 'img/piazza-viva-social-card.png',
    metadata: [
      {name: 'keywords', content: 'events, italy, forlì, romagna, ticketing, hyperlocal, discovery'},
      {name: 'description', content: 'PiazzaViva is the hyperlocal events platform for Italian cities. Discover what is happening in Forlì and Romagna, sell tickets, and grow your audience.'},
    ],
    colorMode: {
      defaultMode: 'dark',
      respectPrefersColorScheme: true,
      disableSwitch: false,
    },
    announcementBar: {
      id: 'launch',
      content:
        '🎉 PiazzaViva is launching in Forlì — <a target="_blank" href="https://github.com/ForliLabs/piazza-viva">star us on GitHub</a> to follow along.',
      backgroundColor: '#7c3aed',
      textColor: '#ffffff',
      isCloseable: true,
    },
    navbar: {
      title: 'PiazzaViva',
      logo: {
        alt: 'PiazzaViva',
        src: 'img/logo.svg',
      },
      items: [
        {
          type: 'docSidebar',
          sidebarId: 'docsSidebar',
          position: 'left',
          label: 'Docs',
        },
        {to: '/docs/getting-started/installation', label: 'Get started', position: 'left'},
        {to: '/docs/api/overview', label: 'API', position: 'left'},
        {to: '/docs/guides/run-an-event', label: 'Guides', position: 'left'},
        {to: '/showcase', label: 'Showcase', position: 'left'},
        {
          href: 'https://github.com/ForliLabs/piazza-viva',
          label: 'GitHub',
          position: 'right',
        },
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Docs',
          items: [
            {label: 'Introduction', to: '/docs/introduction'},
            {label: 'Quick start', to: '/docs/getting-started/quick-start'},
            {label: 'Architecture', to: '/docs/concepts/architecture'},
            {label: 'API reference', to: '/docs/api/overview'},
          ],
        },
        {
          title: 'Guides',
          items: [
            {label: 'Run an event', to: '/docs/guides/run-an-event'},
            {label: 'Embed the widget', to: '/docs/guides/embed-widget'},
            {label: 'Connect Stripe', to: '/docs/guides/stripe-connect'},
            {label: 'Configure scrapers', to: '/docs/guides/scrapers'},
          ],
        },
        {
          title: 'Community',
          items: [
            {label: 'GitHub', href: 'https://github.com/ForliLabs/piazza-viva'},
            {label: 'Discussions', href: 'https://github.com/ForliLabs/piazza-viva/discussions'},
            {label: 'Issues', href: 'https://github.com/ForliLabs/piazza-viva/issues'},
            {label: 'Contributing', to: '/docs/community/contributing'},
          ],
        },
        {
          title: 'More',
          items: [
            {label: 'Changelog', to: '/docs/community/changelog'},
            {label: 'Code of Conduct', to: '/docs/community/code-of-conduct'},
            {label: 'FAQ', to: '/docs/troubleshooting/faq'},
          ],
        },
      ],
      copyright: `Copyright © ${new Date().getFullYear()} PiazzaViva · Made with ❤️ in Forlì.`,
    },
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.dracula,
      additionalLanguages: ['bash', 'json', 'typescript', 'tsx', 'sql'],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
