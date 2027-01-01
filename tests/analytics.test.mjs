import assert from 'node:assert/strict'
import test from 'node:test'
import {
  PRODUCTION_ANALYTICS_HOST,
  buildGtagBootstrapScript,
  gaDisableKey,
  isAnalyticsHost,
  isTrackablePath,
  normalizeMeasurementId,
  shouldEnableAnalyticsForHost,
  shouldLoadAnalytics,
} from '../shared/utils/analytics.ts'

test('GA4 測定 ID は G- 形式の英数字のみ有効とする', () => {
  assert.equal(normalizeMeasurementId('G-KFWLJ5PBSQ'), 'G-KFWLJ5PBSQ')
  assert.equal(normalizeMeasurementId('  G-KFWLJ5PBSQ  '), 'G-KFWLJ5PBSQ')

  assert.equal(normalizeMeasurementId(''), null)
  assert.equal(normalizeMeasurementId('GTM-53J57F3K'), null)
  assert.equal(normalizeMeasurementId('UA-123456-1'), null)
  assert.equal(normalizeMeasurementId("G-ABC';alert(1)"), null)
  assert.equal(normalizeMeasurementId(undefined), null)
  assert.equal(normalizeMeasurementId(null), null)
})

test('公開画面のみ計測対象とし /admin と /login は除外する', () => {
  assert.equal(isTrackablePath('/'), true)
  assert.equal(isTrackablePath('/ramen'), true)
  assert.equal(isTrackablePath('/ramen/search?keyword=%E5%A1%A9'), true)
  assert.equal(isTrackablePath('/detail/ramen-1.html'), true)
  assert.equal(isTrackablePath('/article/ramen-list.html'), true)
  assert.equal(isTrackablePath('/article/ramen-1.html'), true)
  assert.equal(isTrackablePath('/site-policy'), true)
  assert.equal(isTrackablePath('/privacy-policy'), true)
  assert.equal(isTrackablePath('/administrator'), true)
  assert.equal(isTrackablePath('/login-help'), true)

  assert.equal(isTrackablePath('/admin'), false)
  assert.equal(isTrackablePath('/admin/'), false)
  assert.equal(isTrackablePath('/admin/ramen'), false)
  assert.equal(isTrackablePath('/ADMIN/article'), false)
  assert.equal(isTrackablePath('/login'), false)
  assert.equal(isTrackablePath('/login?next=/admin'), false)
  assert.equal(isTrackablePath('/login/callback'), false)
})

test('本番ホスト www.ramen-ikitai.com のみ計測許可ホストと判定する', () => {
  assert.equal(isAnalyticsHost(PRODUCTION_ANALYTICS_HOST), true)
  assert.equal(isAnalyticsHost('WWW.RAMEN-IKITAI.COM:443'), true)

  assert.equal(isAnalyticsHost('ramen-ikitai.com'), false)
  assert.equal(isAnalyticsHost('ramen-ikitai-prd.iamkenji-programing.workers.dev'), false)
  assert.equal(isAnalyticsHost('localhost:3000'), false)
  assert.equal(isAnalyticsHost('127.0.0.1:8787'), false)
  assert.equal(isAnalyticsHost(''), false)
  assert.equal(isAnalyticsHost(undefined), false)
})

test('本番ホストかつ非 Preview かつ有効な測定 ID の公開画面でのみ有効になる', () => {
  const base = {
    measurementId: 'G-KFWLJ5PBSQ',
    previewMode: false,
    host: 'www.ramen-ikitai.com',
    path: '/ramen',
  }
  assert.equal(shouldEnableAnalyticsForHost(base), 'G-KFWLJ5PBSQ')
  assert.equal(shouldLoadAnalytics(base), 'G-KFWLJ5PBSQ')

  // Preview モードでは無効
  assert.equal(shouldEnableAnalyticsForHost({ ...base, previewMode: true }), null)
  assert.equal(shouldLoadAnalytics({ ...base, previewMode: 'true' }), null)

  // ローカル・workers.dev・apex では無効
  assert.equal(shouldLoadAnalytics({ ...base, host: 'localhost:3000' }), null)
  assert.equal(
    shouldLoadAnalytics({ ...base, host: 'ramen-ikitai-prd.iamkenji-programing.workers.dev' }),
    null,
  )
  assert.equal(shouldLoadAnalytics({ ...base, host: 'ramen-ikitai.com' }), null)

  // 測定 ID 未設定・不正では無効
  assert.equal(shouldLoadAnalytics({ ...base, measurementId: '' }), null)
  assert.equal(shouldLoadAnalytics({ ...base, measurementId: 'GTM-53J57F3K' }), null)

  // 本番ホストでも /admin・/login では読み込まない
  assert.equal(shouldLoadAnalytics({ ...base, path: '/admin' }), null)
  assert.equal(shouldLoadAnalytics({ ...base, path: '/admin/ramen' }), null)
  assert.equal(shouldLoadAnalytics({ ...base, path: '/login' }), null)
})

test('無効化フラグキーとブートストラップスクリプトを安全に生成する', () => {
  assert.equal(gaDisableKey('G-KFWLJ5PBSQ'), 'ga-disable-G-KFWLJ5PBSQ')

  const script = buildGtagBootstrapScript('G-KFWLJ5PBSQ')
  assert.match(script, /window\.location\.hostname\.toLowerCase\(\) === 'www\.ramen-ikitai\.com'/)
  assert.match(script, /window\.dataLayer = window\.dataLayer \|\| \[\];/)
  assert.match(script, /function gtag\(\)\{dataLayer\.push\(arguments\);\}/)
  assert.match(script, /gtag\('config', 'G-KFWLJ5PBSQ'\);/)
  assert.match(script, /window\['ga-disable-G-KFWLJ5PBSQ'\] = true;/)
  assert.doesNotMatch(script, /[<>]/)

  assert.throws(() => buildGtagBootstrapScript('invalid-id'))
  assert.throws(() => buildGtagBootstrapScript('G-KFWLJ5PBSQ', "bad';alert(1)"))
})
