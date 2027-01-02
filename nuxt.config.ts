import { existsSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  modules: ['@nuxt/eslint'],
  compatibilityDate: '2026-01-01',
  devtools: { enabled: false },
  css: ['~/assets/main.css'],
  vite: { plugins: [tailwindcss()] },
  nitro: { preset: 'cloudflare_module', cloudflare: { nodeCompat: true } },
  runtimeConfig: {
    public: {
      supabaseUrl: 'http://127.0.0.1:55321',
      supabaseKey: '',
      previewMode: false,
      gaMeasurementId: '',
    },
  },
  app: {
    head: {
      htmlAttrs: { lang: 'ja' },
      title: 'ラーメンイキタイ in 浜松',
      link: [{ rel: 'icon', href: existsSync('public/favicon.ico') ? '/favicon.ico' : '/image/noimg.png' }],
    },
  },
  routeRules: {
    '/admin': { ssr: false },
    '/admin/**': { ssr: false },
    '/login': { ssr: false },
  },
})
