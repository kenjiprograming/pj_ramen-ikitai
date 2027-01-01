import { existsSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'

const policyLinks = [
  { href: '/pdf/site-policy.pdf', label: 'このサイトについて' },
  { href: '/pdf/privacy-policy.pdf', label: '個人情報保護方針' },
].filter(link => existsSync('public' + link.href))

export default defineNuxtConfig({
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
      policyLinks,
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
