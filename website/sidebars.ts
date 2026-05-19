import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  docsSidebar: [
    'introduction',
    {
      type: 'category',
      label: 'Getting started',
      collapsed: false,
      items: [
        'getting-started/installation',
        'getting-started/quick-start',
        'getting-started/project-tour',
        'getting-started/environment-variables',
      ],
    },
    {
      type: 'category',
      label: 'Core concepts',
      items: [
        'concepts/architecture',
        'concepts/data-model',
        'concepts/event-lifecycle',
        'concepts/event-bus',
        'concepts/security',
      ],
    },
    {
      type: 'category',
      label: 'Guides',
      items: [
        'guides/run-an-event',
        'guides/ticketing',
        'guides/stripe-connect',
        'guides/embed-widget',
        'guides/scrapers',
        'guides/ai-enrichment',
        'guides/notifications',
        'guides/multi-city',
      ],
    },
    {
      type: 'category',
      label: 'API reference',
      items: [
        'api/overview',
        'api/authentication',
        'api/events',
        'api/venues',
        'api/tickets',
        'api/webhooks',
        'api/rate-limits',
        'api/errors',
      ],
    },
    {
      type: 'category',
      label: 'Configuration',
      items: [
        'configuration/deployment',
        'configuration/database',
        'configuration/monitoring',
      ],
    },
    {
      type: 'category',
      label: 'Troubleshooting',
      items: [
        'troubleshooting/common-issues',
        'troubleshooting/faq',
      ],
    },
    {
      type: 'category',
      label: 'Community',
      items: [
        'community/contributing',
        'community/code-of-conduct',
        'community/changelog',
        'community/comparison',
      ],
    },
  ],
};

export default sidebars;
