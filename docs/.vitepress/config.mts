import { defineConfig } from 'vitepress'

export default defineConfig({
  base: '/file-export/',
  title: 'Laravel File Export',
  description:
    'A powerful, fluent file export & import package for Laravel — XLSX, CSV, TSV, ODS, HTML, PDF. Built directly on PhpSpreadsheet with its own in-house engine.',
  lang: 'en-US',
  lastUpdated: true,
  cleanUrls: true,

  head: [
    ['meta', { name: 'theme-color', content: '#4472C4' }],
    ['meta', { name: 'og:type', content: 'website' }],
    ['meta', { name: 'og:title', content: 'Laravel File Export' }],
    [
      'meta',
      {
        name: 'og:description',
        content:
          'Fluent file export & import for Laravel. Scales from 10 rows to 10M+.',
      },
    ],
  ],

  themeConfig: {
    logo: undefined,

    nav: [
      { text: 'Guide', link: '/guide/introduction', activeMatch: '/guide/' },
      { text: 'Exporting', link: '/export/data-sources', activeMatch: '/export/' },
      { text: 'Importing', link: '/import/getting-started', activeMatch: '/import/' },
      { text: 'Reference', link: '/reference/fileexporter-api', activeMatch: '/reference/' },
      {
        text: 'v2.x',
        items: [
          { text: 'Changelog', link: '/changelog' },
          { text: 'vs. Laravel Excel', link: '/comparison' },
        ],
      },
    ],

    sidebar: {
      '/': [
        {
          text: 'Getting Started',
          collapsed: false,
          items: [
            { text: 'Introduction', link: '/guide/introduction' },
            { text: 'Installation', link: '/guide/installation' },
            { text: 'Quick Start', link: '/guide/quick-start' },
            { text: 'Configuration', link: '/guide/configuration' },
          ],
        },
        {
          text: 'Exporting',
          collapsed: false,
          items: [
            { text: 'Data Sources', link: '/export/data-sources' },
            { text: 'Output Modes', link: '/export/output-modes' },
            { text: 'Formats', link: '/export/formats' },
            { text: 'Columns & Sheet Options', link: '/export/columns-and-sheets' },
            { text: 'Multi-Sheet Workbooks', link: '/export/multi-sheet' },
            { text: 'Styling', link: '/export/styling' },
            { text: 'Charts & Images', link: '/export/charts-and-images' },
            { text: 'Large Datasets', link: '/export/large-datasets' },
            { text: 'Reusable Exportables', link: '/export/exportable-classes' },
            { text: 'Conditionals & Macros', link: '/export/conditionals-and-macros' },
            { text: 'Runtime Overrides', link: '/export/runtime-overrides' },
          ],
        },
        {
          text: 'Importing',
          collapsed: false,
          items: [
            { text: 'Getting Started', link: '/import/getting-started' },
            { text: 'Import Contracts', link: '/import/contracts' },
            { text: 'Models & Persistence', link: '/import/models-and-persistence' },
            { text: 'Validation', link: '/import/validation' },
            { text: 'Large & Queued Imports', link: '/import/large-imports' },
          ],
        },
        {
          text: 'Queue, Email & Events',
          collapsed: false,
          items: [
            { text: 'Queueing', link: '/delivery/queueing' },
            { text: 'Completion Hooks', link: '/delivery/completion-hooks' },
            { text: 'Email Delivery', link: '/delivery/email' },
            { text: 'Events', link: '/delivery/events' },
          ],
        },
        {
          text: 'Advanced',
          collapsed: false,
          items: [
            { text: 'Swapping Implementations', link: '/advanced/swapping-implementations' },
            { text: 'Custom Engine', link: '/advanced/custom-engine' },
            { text: 'Architecture', link: '/advanced/architecture' },
            { text: 'Testing', link: '/advanced/testing' },
          ],
        },
        {
          text: 'API Reference',
          collapsed: false,
          items: [
            { text: 'FileExporter', link: '/reference/fileexporter-api' },
            { text: 'FileImporter', link: '/reference/fileimporter-api' },
            { text: 'Configuration Keys', link: '/reference/config-reference' },
            { text: 'DTOs', link: '/reference/dtos' },
            { text: 'Enums', link: '/reference/enums' },
            { text: 'Events', link: '/reference/events' },
            { text: 'Exceptions', link: '/reference/exceptions' },
            { text: 'Jobs', link: '/reference/jobs' },
            { text: 'Import Contracts', link: '/reference/import-contracts' },
          ],
        },
        {
          text: 'Meta',
          collapsed: false,
          items: [
            { text: 'vs. Laravel Excel', link: '/comparison' },
            { text: 'Changelog', link: '/changelog' },
          ],
        },
      ],
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/anilkumarthakur60/file-export' },
    ],

    search: {
      provider: 'local',
    },

    editLink: {
      pattern:
        'https://github.com/anilkumarthakur60/file-export/edit/2.x-rewrite/docs/:path',
      text: 'Edit this page on GitHub',
    },

    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2024–present Anil Kumar Thakur',
    },

    docFooter: {
      prev: true,
      next: true,
    },

    outline: {
      level: [2, 3],
      label: 'On this page',
    },
  },
})
