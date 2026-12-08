import { fileURLToPath, URL } from 'node:url';

import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { VitePWA } from 'vite-plugin-pwa';

// https://vite.dev/config/
export default defineConfig({
  base: '/leaning-music',
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png'],
      manifest: {
        id: '/leaning-music/',
        name: 'Harmony — Treino de Claves',
        short_name: 'Harmony',
        description:
          'Treine a leitura de notas nas claves de Sol, Fá e Dó direto no navegador.',
        lang: 'pt-BR',
        theme_color: '#122222',
        background_color: '#122222',
        display: 'standalone',
        start_url: '/leaning-music/',
        scope: '/leaning-music/',
        categories: ['education', 'music'],
        icons: [
          {
            src: 'icon192_rounded.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icon192_maskable.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: 'icon512_rounded.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icon512_maskable.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
