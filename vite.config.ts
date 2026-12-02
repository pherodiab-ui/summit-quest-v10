import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';
import {SUMMITQUEST_PWA_MANIFEST, WORKBOX_PRECACHE_GLOB} from './src/pwa/pwaConfig';

export default defineConfig(() => {
  return {
    publicDir: 'pwa-public' as const,
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'prompt',
        devOptions: {
          enabled: false,
        },
        includeAssets: [
          'icon.svg',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
          'apple-touch-icon.png',
        ],
        manifest: SUMMITQUEST_PWA_MANIFEST,
        workbox: {
          globPatterns: [WORKBOX_PRECACHE_GLOB],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          cleanupOutdatedCaches: true,
          navigateFallback: 'index.html',
        },
      }),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      rolldownOptions: {
        output: {
          manualChunks(id) {
            if (
              id.includes('node_modules/react/') ||
              id.includes('node_modules/react-dom/') ||
              id.includes('node_modules/scheduler/')
            ) {
              return 'vendor-react';
            }
            if (id.includes('node_modules/lucide-react')) {
              return 'vendor-icons';
            }
            if (id.includes('node_modules/motion') || id.includes('node_modules/framer-motion')) {
              return 'vendor-motion';
            }
            if (
              id.includes('src/algorithms/geometry') ||
              id.includes('src/algorithms/triangle') ||
              id.includes('src/algorithms/specialLines')
            ) {
              return 'math-generators-a';
            }
            if (
              id.includes('src/algorithms/congruence') ||
              id.includes('src/algorithms/similarity') ||
              id.includes('src/algorithms/pythagorean') ||
              id.includes('src/algorithms/quadrilateral') ||
              id.includes('src/algorithms/proof')
            ) {
              return 'math-generators-b';
            }
            if (
              id.includes('src/algorithms/soundIslandEngine') ||
              id.includes('src/algorithms/wordForestEngine') ||
              id.includes('src/algorithms/memoryValleyEngine') ||
              id.includes('src/algorithms/storyKingdomEngine') ||
              id.includes('src/algorithms/focusCityEngine') ||
              id.includes('src/algorithms/supportiveValidator')
            ) {
              return 'supportive-engines';
            }
            return undefined;
          },
        },
      },
    },
    server: {
      host: '0.0.0.0',
      port: 3000,
      allowedHosts: true as const,
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
