import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildContentSecurityPolicy,
  buildSecurityHeaders,
  normalizeOrigin,
} from '../shared/utils/securityHeaders.ts'

function parseCsp(csp) {
  return new Map(
    csp.split(';').map((entry) => {
      const [name, ...values] = entry.trim().split(/\s+/)
      return [name, values]
    }),
  )
}

test('normalizeOrigin は http/https のオリジンだけを安全に抽出する', () => {
  assert.equal(normalizeOrigin('https://example.supabase.co'), 'https://example.supabase.co')
  assert.equal(normalizeOrigin('  https://example.supabase.co/storage/v1?x=1  '), 'https://example.supabase.co')
  assert.equal(normalizeOrigin('http://127.0.0.1:55321/'), 'http://127.0.0.1:55321')
  assert.equal(normalizeOrigin('http://user:pass@localhost:55321/rest/v1'), 'http://localhost:55321')

  assert.equal(normalizeOrigin(''), null)
  assert.equal(normalizeOrigin('   '), null)
  assert.equal(normalizeOrigin(undefined), null)
  assert.equal(normalizeOrigin(null), null)
  assert.equal(normalizeOrigin('not-a-url'), null)
  assert.equal(normalizeOrigin('javascript:alert(1)'), null)
  assert.equal(normalizeOrigin('data:text/html,hello'), null)
  assert.equal(normalizeOrigin('ftp://example.com'), null)
})

test('基本セキュリティヘッダがすべて設定される', () => {
  const headers = buildSecurityHeaders({
    supabaseUrl: 'https://example.supabase.co',
    previewMode: false,
    gaMeasurementId: 'G-KFWLJ5PBSQ',
    host: 'www.ramen-ikitai.com',
    isDev: false,
  })

  assert.equal(headers['X-Content-Type-Options'], 'nosniff')
  assert.equal(headers['Referrer-Policy'], 'strict-origin-when-cross-origin')
  assert.equal(headers['X-Frame-Options'], 'DENY')
  assert.equal(headers['Permissions-Policy'], 'camera=(), microphone=(), geolocation=()')
  assert.ok(headers['Content-Security-Policy'].length > 0)
})

test('本番環境（www.ramen-ikitai.com）では Supabase と GA4 のオリジンだけを許可する', () => {
  const csp = buildContentSecurityPolicy({
    supabaseUrl: 'https://example.supabase.co/',
    previewMode: false,
    gaMeasurementId: 'G-KFWLJ5PBSQ',
    host: 'www.ramen-ikitai.com',
    isDev: false,
  })
  const directives = parseCsp(csp)

  assert.deepEqual(directives.get('default-src'), ["'self'"])
  assert.deepEqual(directives.get('base-uri'), ["'self'"])
  assert.deepEqual(directives.get('form-action'), ["'self'"])
  assert.deepEqual(directives.get('frame-ancestors'), ["'none'"])
  assert.deepEqual(directives.get('frame-src'), ["'none'"])
  assert.deepEqual(directives.get('object-src'), ["'none'"])
  assert.deepEqual(directives.get('font-src'), ["'self'"])
  assert.deepEqual(directives.get('style-src'), ["'self'", "'unsafe-inline'"])

  assert.deepEqual(directives.get('script-src'), [
    "'self'",
    "'unsafe-inline'",
    'https://www.googletagmanager.com',
  ])
  assert.deepEqual(directives.get('img-src'), [
    "'self'",
    'data:',
    'https://example.supabase.co',
    'https://*.google-analytics.com',
    'https://analytics.google.com',
    'https://*.analytics.google.com',
    'https://www.googletagmanager.com',
  ])
  assert.deepEqual(directives.get('connect-src'), [
    "'self'",
    'https://example.supabase.co',
    'https://*.google-analytics.com',
    'https://analytics.google.com',
    'https://*.analytics.google.com',
    'https://www.googletagmanager.com',
  ])

  assert.doesNotMatch(csp, /'unsafe-eval'/)
  assert.doesNotMatch(csp, /ws:\/\/localhost/)
})

test('Preview 環境では Supabase と GA4 を CSP に含めない', () => {
  const csp = buildContentSecurityPolicy({
    supabaseUrl: 'http://127.0.0.1:55321',
    previewMode: true,
    gaMeasurementId: 'G-KFWLJ5PBSQ',
    host: 'www.ramen-ikitai.com',
    isDev: false,
  })
  const directives = parseCsp(csp)

  assert.deepEqual(directives.get('script-src'), ["'self'", "'unsafe-inline'"])
  assert.deepEqual(directives.get('img-src'), ["'self'", 'data:'])
  assert.deepEqual(directives.get('connect-src'), ["'self'"])
})

test('workers.dev などの非本番ホストでは GA4 を含めず Supabase のみ許可する', () => {
  const csp = buildContentSecurityPolicy({
    supabaseUrl: 'https://example.supabase.co',
    previewMode: false,
    gaMeasurementId: 'G-KFWLJ5PBSQ',
    host: 'ramen-ikitai-prd.iamkenji-programing.workers.dev',
    isDev: false,
  })
  const directives = parseCsp(csp)

  assert.deepEqual(directives.get('script-src'), ["'self'", "'unsafe-inline'"])
  assert.deepEqual(directives.get('img-src'), ["'self'", 'data:', 'https://example.supabase.co'])
  assert.deepEqual(directives.get('connect-src'), ["'self'", 'https://example.supabase.co'])
})

test('ローカル開発時（isDev: true）は Vite HMR 用ローカル接続とローカル Supabase を許可する', () => {
  const csp = buildContentSecurityPolicy({
    supabaseUrl: 'http://127.0.0.1:55321',
    previewMode: false,
    gaMeasurementId: '',
    host: 'localhost:3000',
    isDev: true,
  })
  const directives = parseCsp(csp)

  assert.deepEqual(directives.get('script-src'), ["'self'", "'unsafe-inline'"])
  assert.deepEqual(directives.get('img-src'), ["'self'", 'data:', 'http://127.0.0.1:55321'])
  assert.deepEqual(directives.get('connect-src'), [
    "'self'",
    'http://127.0.0.1:55321',
    'http://localhost:*',
    'http://127.0.0.1:*',
    'ws://localhost:*',
    'ws://127.0.0.1:*',
  ])
})
