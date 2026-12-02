export const PWA_ICON_PATHS = {
  svg: '/icon.svg',
  icon192: '/pwa-192x192.png',
  icon512: '/pwa-512x512.png',
  maskable512: '/pwa-maskable-512x512.png',
  appleTouchIcon: '/apple-touch-icon.png',
} as const;

export const SUMMITQUEST_PWA_MANIFEST = {
  id: '/',
  name: 'SummitQuest',
  short_name: 'SummitQuest',
  description:
    'A calm, offline-ready Grade 8 geometry, literacy, and cognitive skill adventure built for neurodivergent learners.',
  start_url: './',
  scope: './',
  display: 'standalone' as const,
  orientation: 'any' as const,
  background_color: '#f3f6fb',
  theme_color: '#1d4ed8',
  categories: ['education'],
  icons: [
    {
      src: PWA_ICON_PATHS.icon192,
      sizes: '192x192',
      type: 'image/png',
      purpose: 'any',
    },
    {
      src: PWA_ICON_PATHS.icon512,
      sizes: '512x512',
      type: 'image/png',
      purpose: 'any',
    },
    {
      src: PWA_ICON_PATHS.maskable512,
      sizes: '512x512',
      type: 'image/png',
      purpose: 'maskable',
    },
  ],
};

export const WORKBOX_PRECACHE_GLOB = '**/*.{js,css,html,ico,png,svg,webp,jpg,woff,woff2,json}';
