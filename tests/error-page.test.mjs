import assert from 'node:assert/strict'
import test from 'node:test'
import {
  ERROR_PAGE_HOME_PATH,
  ERROR_PAGE_ROBOTS,
  resolveErrorPage,
  resolveErrorStatusCode,
} from '../shared/utils/errorPage.ts'

test('エラーページ用の定数が期待どおりに定義されている', () => {
  assert.equal(ERROR_PAGE_HOME_PATH, '/ramen')
  assert.equal(ERROR_PAGE_ROBOTS, 'noindex, nofollow')
})

test('resolveErrorStatusCode は statusCode / status から有効な HTTP エラーステータスを抽出する', () => {
  assert.equal(resolveErrorStatusCode({ statusCode: 404 }), 404)
  assert.equal(resolveErrorStatusCode({ status: 503 }), 503)
  assert.equal(resolveErrorStatusCode({ statusCode: '403' }), 403)
  assert.equal(resolveErrorStatusCode({ statusCode: 200, status: 404 }), 404)
  assert.equal(resolveErrorStatusCode({ statusCode: 400 }), 400)
  assert.equal(resolveErrorStatusCode({ statusCode: 599 }), 599)
})

test('resolveErrorStatusCode は無効値や未指定を 500 にフォールバックする', () => {
  assert.equal(resolveErrorStatusCode(undefined), 500)
  assert.equal(resolveErrorStatusCode(null), 500)
  assert.equal(resolveErrorStatusCode({}), 500)
  assert.equal(resolveErrorStatusCode({ statusCode: 200 }), 500)
  assert.equal(resolveErrorStatusCode({ statusCode: 301 }), 500)
  assert.equal(resolveErrorStatusCode({ statusCode: 600 }), 500)
  assert.equal(resolveErrorStatusCode({ statusCode: 404.5 }), 500)
  assert.equal(resolveErrorStatusCode({ statusCode: Number.NaN }), 500)
  assert.equal(resolveErrorStatusCode({ statusCode: 'not-a-number' }), 500)
})

test('404 エラーは専用のタイトル・見出し・メッセージを返す', () => {
  const result = resolveErrorPage({ statusCode: 404 })
  assert.equal(result.statusCode, 404)
  assert.equal(result.category, 'not-found')
  assert.equal(result.title, 'ページが見つかりません | ラーメンイキタイ')
  assert.equal(result.heading, 'ページが見つかりません')
  assert.match(result.description, /お探しのページ/)
})

test('503 エラーは一時利用不可のタイトル・見出し・メッセージを返す', () => {
  const result = resolveErrorPage({ statusCode: 503 })
  assert.equal(result.statusCode, 503)
  assert.equal(result.category, 'service-unavailable')
  assert.equal(result.title, '一時的にご利用いただけません | ラーメンイキタイ')
  assert.equal(result.heading, '一時的にご利用いただけません')
  assert.match(result.description, /しばらく時間をおいて/)
})

test('500 などの 5xx エラーはサーバーエラーのタイトル・見出し・メッセージを返す', () => {
  for (const statusCode of [500, 502, 504]) {
    const result = resolveErrorPage({ statusCode })
    assert.equal(result.statusCode, statusCode)
    assert.equal(result.category, 'server-error')
    assert.equal(result.title, 'サーバーエラーが発生しました | ラーメンイキタイ')
    assert.equal(result.heading, 'サーバーエラーが発生しました')
    assert.match(result.description, /しばらく時間をおいて/)
  }
})

test('404 以外の 4xx エラーはクライアントエラー向けのタイトル・見出し・メッセージを返す', () => {
  for (const statusCode of [400, 401, 403, 405, 429]) {
    const result = resolveErrorPage({ statusCode })
    assert.equal(result.statusCode, statusCode)
    assert.equal(result.category, 'client-error')
    assert.equal(result.title, 'ページを表示できません | ラーメンイキタイ')
    assert.equal(result.heading, 'ページを表示できません')
    assert.match(result.description, /リクエストを正しく処理できませんでした/)
  }
})

test('内部エラーメッセージやスタックトレースは表示内容に含まれない', () => {
  const sensitiveInputs = [
    {
      statusCode: 503,
      statusMessage: 'Missing Supabase key',
      message: '[GET] "/api/ramens": 503 Missing Supabase key',
      stack: 'Error: Missing Supabase key\n    at publicDatabase (/app/server/utils/database.ts:14:29)',
      data: { secret: 'super-secret-token' },
    },
    {
      statusCode: 500,
      statusMessage: 'Internal Postgres connection refused',
      message: 'connect ECONNREFUSED 127.0.0.1:54322',
      stack: 'Error: ECONNREFUSED\n    at TCPConnectWrap.afterConnect',
    },
    {
      statusCode: 404,
      message: 'Page not found: /secret-internal-path',
      stack: 'Error: Not Found\n    at router.mjs:12:34',
    },
    {
      statusCode: 403,
      statusText: 'Forbidden internal policy',
      message: 'RLS policy violation on table articles',
      stack: 'Error: Forbidden\n    at auth.ts:99:1',
    },
  ]

  for (const input of sensitiveInputs) {
    const serialized = JSON.stringify(resolveErrorPage(input))
    assert.doesNotMatch(serialized, /Supabase|ECONNREFUSED|super-secret-token|secret-internal-path|RLS policy|stack|database\.ts|router\.mjs|auth\.ts/i)
  }
})
