import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const demo = env.VITE_DEMO === '1'
  return {
    // Relative base: the build runs from a domain root or any sub-folder.
    base: './',
    build: { sourcemap: false, target: 'es2022' },
    plugins: [
      react(),
      VitePWA({
        disable: demo, // the preview build runs inside a viewer that does not allow service workers
        registerType: 'autoUpdate',
        injectRegister: false,
        includeAssets: ['app-icon.svg', 'apple-touch-icon.png'],
        manifest: {
          id: './',
          name: 'Human OS',
          short_name: 'Human OS',
          description: 'A calm personal operating system: daily outcomes, the Floor, inbox, projects, people, money, food and reviews.',
          start_url: './',
          scope: './',
          display: 'standalone',
          orientation: 'any',
          background_color: '#F7F8FA',
          theme_color: '#2F5BD3',
          categories: ['productivity', 'lifestyle'],
          icons: [
            { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
            { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
            { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
          shortcuts: [
            { name: 'Capture a thought', url: './#/inbox', icons: [{ src: 'pwa-192.png', sizes: '192x192' }] },
            { name: 'Evening check-in', url: './#/evening', icons: [{ src: 'pwa-192.png', sizes: '192x192' }] },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
          navigateFallback: 'index.html',
          cleanupOutdatedCaches: true,
        },
      }),
    ],
  }
})
