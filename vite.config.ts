/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Naam van je GitHub-repository. Heet je repo anders? Pas dit aan.
const REPO = 'vorm'
const VERSION = process.env.npm_package_version ?? '0.1.0'

export default defineConfig({
  base: `/${REPO}/`,
  define: { __APP_VERSION__: JSON.stringify(VERSION) },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'logo.svg'],
      manifest: {
        name: 'VORM — training & voeding',
        short_name: 'VORM',
        description: 'Persoonlijk trainings- en voedingsplan dat elke week bijstuurt.',
        lang: 'nl',
        start_url: '.',
        scope: '.',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0D0D0F',
        theme_color: '#0D0D0F',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: 'index.html',
        runtimeCaching: [
          {
            // Productfoto's van Wikimedia Commons: één keer laden, daarna offline
            urlPattern: ({ url }) => url.hostname === 'upload.wikimedia.org' || url.hostname === 'images.openfoodfacts.org',
            handler: 'CacheFirst',
            options: { cacheName: 'productfotos', expiration: { maxEntries: 300, maxAgeSeconds: 60 * 60 * 24 * 90 }, cacheableResponse: { statuses: [0, 200] } },
          },
        ],
      },
    }),
  ],
  test: {
    include: ['src/**/*.test.ts'],
  },
})
