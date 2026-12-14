import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

const basePath = process.env.VITE_BASE_PATH ?? '/';

export default defineConfig({
  base: basePath,
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/icon-192.svg', 'icons/icon-512.svg'],
      manifest: {
        name: 'Lords of Hellas — Companion',
        short_name: 'LoH Companion',
        description:
          'Offline-first PWA companion for Lords of Hellas: Competitive Player Aid, Unofficial Patch 3.2, Persian Invasion Solo Campaign, Kronos A.I. Extinction, Automa 1.1 & AGÔN.',
        theme_color: '#0C0E13',
        background_color: '#0C0E13',
        display: 'standalone',
        orientation: 'any',
        start_url: basePath,
        scope: basePath,
        icons: [
          {
            src: 'icons/icon-192.svg',
            sizes: '192x192',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
          {
            src: 'icons/icon-512.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff,woff2,png,webp}'],
        cleanupOutdatedCaches: true,
      },
    }),
  ],
});
