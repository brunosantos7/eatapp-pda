const path = require('path');
const { defineConfig } = require('vite');
const react = require('@vitejs/plugin-react');
const { VitePWA } = require('vite-plugin-pwa');

module.exports = defineConfig({
  base: '/pda/',
  plugins: [
    react({
      include: [/\.jsx?$/],
    }),
    VitePWA({
      registerType: 'prompt',
      includeAssets: ['icons/apple-touch-icon.png'],
      manifest: {
        name: 'EatApp PDA',
        short_name: 'PDA',
        description: 'Pedidos, tickets e mesas da sala',
        start_url: '/pda/',
        scope: '/pda/',
        display: 'standalone',
        background_color: '#f8fafc',
        theme_color: '#ff6b35',
        lang: 'pt',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
      workbox: {
        navigateFallback: '/index.html',
        globPatterns: ['**/*.{js,css,html,png,svg,ico,woff2}'],
      },
    }),
  ],
  envPrefix: 'REACT_APP_',
  resolve: {
    alias: process.env.VITEST
      ? { 'virtual:pwa-register/react': path.resolve(__dirname, 'src/test/pwaRegisterStub.js') }
      : {},
  },
  server: {
    port: 5174,
    host: true,
  },
  esbuild: {
    loader: 'jsx',
    include: /src\/.*\.jsx?$/,
    jsx: 'automatic',
  },
  optimizeDeps: {
    esbuildOptions: {
      loader: {
        '.js': 'jsx',
        '.jsx': 'jsx',
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    include: ['src/**/*.test.{js,jsx}'],
    setupFiles: ['./src/test/setup.js'],
  },
});
