import { defineConfig } from 'vitest/config';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: process.env.VITE_BASE ?? '/',
  build: {
    rollupOptions: {
      output: {
        // content packs get their own folder so the service worker can skip them
        chunkFileNames: (chunk) =>
          chunk.facadeModuleId?.replace(/\\/g, '/').includes('/src/packs/')
            ? 'assets/packs/[name]-[hash].js'
            : 'assets/[name]-[hash].js',
      },
    },
  },
  plugins: [
    tailwindcss(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,mp3,ogg}'],
        globIgnores: ['**/assets/packs/**'],
        navigateFallback: 'index.html',
      },
      manifest: {
        name: 'StudyKids',
        short_name: 'StudyKids',
        display: 'standalone',
        orientation: 'any',
        background_color: '#FFFDF7',
        theme_color: '#F59E0B',
        start_url: '.',
        scope: '.',
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: { environment: 'jsdom', pool: 'vmThreads', include: ['tests/**/*.test.ts'] },
});
