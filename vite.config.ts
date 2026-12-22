import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Sober Path — mobile-first PWA
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/icon.svg'],
      manifest: {
        id: '/',
        name: 'Sober Path',
        short_name: 'Sober Path',
        description:
          'Comunitatea sobrietății. Contor de zile, meditația zilei, jurnal, cercuri private, întâlniri AA și SOS pentru pofte. / The sobriety community. Daily counter, meditation, journal, private circles, AA meetings and SOS.',
        lang: 'ro',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        background_color: '#0b1220',
        theme_color: '#0b1220',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: '/icons/icon.svg', sizes: 'any', type: 'image/svg+xml' },
        ],
      },
      workbox: {
        // nu pre-cache-ăm index.html: navigațiile merg NETWORK-FIRST (mai jos),
        // ca browserul să primească mereu indexul curent — fără ecrane negre după deploy
        globPatterns: ['**/*.{js,css,svg,png,ico,woff2,webmanifest}', '**/articole/*.html'],
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'navigations',
              networkTimeoutSeconds: 4,
              expiration: { maxEntries: 16 },
            },
          },
        ],
      },
    }),
  ],
  server: { host: true, port: 5173 },
})
