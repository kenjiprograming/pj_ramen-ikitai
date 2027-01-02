import assert from 'node:assert/strict'
import test from 'node:test'
import {
  createLazySupabaseClientLoader,
  isSupabaseClientPath,
  resolveSupabaseClientConfig,
  shouldInitSupabaseClient,
} from '../shared/utils/supabaseClient.ts'

const baseConfig = {
  supabaseUrl: 'https://example.supabase.co',
  supabaseKey: 'sb_publishable_test_key',
  previewMode: false,
}

test('/login と /admin 配下のみ Supabase クライアント初期化対象パスと判定する', () => {
  assert.equal(isSupabaseClientPath('/login'), true)
  assert.equal(isSupabaseClientPath('/login/'), true)
  assert.equal(isSupabaseClientPath('/login?next=/admin'), true)
  assert.equal(isSupabaseClientPath('/login#form'), true)
  assert.equal(isSupabaseClientPath('/LOGIN'), true)
  assert.equal(isSupabaseClientPath('/admin'), true)
  assert.equal(isSupabaseClientPath('/admin/'), true)
  assert.equal(isSupabaseClientPath('/admin/ramen'), true)
  assert.equal(isSupabaseClientPath('/admin/article/1/edit'), true)
  assert.equal(isSupabaseClientPath('/ADMIN/shop/create'), true)
  assert.equal(isSupabaseClientPath('//admin/ramen'), true)

  assert.equal(isSupabaseClientPath('/'), false)
  assert.equal(isSupabaseClientPath('/ramen'), false)
  assert.equal(isSupabaseClientPath('/ramen/search?keyword=%E5%A1%A9'), false)
  assert.equal(isSupabaseClientPath('/detail/ramen-1.html'), false)
  assert.equal(isSupabaseClientPath('/article/ramen-list.html'), false)
  assert.equal(isSupabaseClientPath('/article/ramen-1.html'), false)
  assert.equal(isSupabaseClientPath('/site-policy'), false)
  assert.equal(isSupabaseClientPath('/privacy-policy'), false)
  assert.equal(isSupabaseClientPath('/administrator'), false)
  assert.equal(isSupabaseClientPath('/login-help'), false)
  assert.equal(isSupabaseClientPath(''), false)
  assert.equal(isSupabaseClientPath(undefined), false)
})

test('設定解決は非 Preview かつ URL・キーが非空のときのみ有効になる', () => {
  assert.deepEqual(
    resolveSupabaseClientConfig({
      supabaseUrl: '  https://example.supabase.co  ',
      supabaseKey: '  sb_publishable_test_key  ',
      previewMode: false,
    }),
    { url: 'https://example.supabase.co', key: 'sb_publishable_test_key' },
  )

  assert.equal(resolveSupabaseClientConfig({ ...baseConfig, previewMode: true }), null)
  assert.equal(resolveSupabaseClientConfig({ ...baseConfig, previewMode: 'true' }), null)
  assert.equal(resolveSupabaseClientConfig({ ...baseConfig, previewMode: '1' }), null)
  assert.equal(resolveSupabaseClientConfig({ ...baseConfig, supabaseUrl: '' }), null)
  assert.equal(resolveSupabaseClientConfig({ ...baseConfig, supabaseUrl: '   ' }), null)
  assert.equal(resolveSupabaseClientConfig({ ...baseConfig, supabaseKey: '' }), null)
  assert.equal(resolveSupabaseClientConfig({ ...baseConfig, supabaseKey: '   ' }), null)
  assert.equal(resolveSupabaseClientConfig({ ...baseConfig, supabaseUrl: undefined }), null)
  assert.equal(resolveSupabaseClientConfig({ ...baseConfig, supabaseKey: null }), null)
})

test('クライアント側かつ対象パスかつ有効設定のときのみ初期化を許可する', () => {
  assert.deepEqual(
    shouldInitSupabaseClient({ ...baseConfig, isClient: true, path: '/login' }),
    { url: 'https://example.supabase.co', key: 'sb_publishable_test_key' },
  )
  assert.deepEqual(
    shouldInitSupabaseClient({ ...baseConfig, isClient: true, path: '/admin/ramen' }),
    { url: 'https://example.supabase.co', key: 'sb_publishable_test_key' },
  )

  // SSR では対象パスでも初期化しない
  assert.equal(shouldInitSupabaseClient({ ...baseConfig, isClient: false, path: '/login' }), null)
  assert.equal(shouldInitSupabaseClient({ ...baseConfig, isClient: false, path: '/admin' }), null)

  // 公開ページでは初期化しない
  assert.equal(shouldInitSupabaseClient({ ...baseConfig, isClient: true, path: '/ramen' }), null)
  assert.equal(
    shouldInitSupabaseClient({ ...baseConfig, isClient: true, path: '/detail/ramen-1.html' }),
    null,
  )

  // Preview モードでは対象パスでも初期化しない
  assert.equal(
    shouldInitSupabaseClient({ ...baseConfig, previewMode: true, isClient: true, path: '/admin' }),
    null,
  )
})

test('遅延ローダーは公開ページ・SSR・Preview でファクトリを呼ばず、対象パスではキャッシュを再利用する', async () => {
  let calls = 0
  const loader = createLazySupabaseClientLoader(async (config) => {
    calls += 1
    return { id: calls, config }
  })

  // 公開ページ・SSR・Preview ではファクトリを一切呼ばない
  assert.equal(await loader.get({ ...baseConfig, isClient: true, path: '/ramen' }), null)
  assert.equal(await loader.get({ ...baseConfig, isClient: true, path: '/ramen/search' }), null)
  assert.equal(await loader.get({ ...baseConfig, isClient: true, path: '/detail/ramen-1.html' }), null)
  assert.equal(await loader.get({ ...baseConfig, isClient: true, path: '/article/ramen-1.html' }), null)
  assert.equal(await loader.get({ ...baseConfig, isClient: false, path: '/admin' }), null)
  assert.equal(
    await loader.get({ ...baseConfig, previewMode: true, isClient: true, path: '/login' }),
    null,
  )
  assert.equal(calls, 0)

  // 初回の対象パス呼び出しでのみ生成し、以降の /login・/admin 間遷移では同一インスタンスを再利用する
  const first = await loader.get({ ...baseConfig, isClient: true, path: '/login' })
  const second = await loader.get({ ...baseConfig, isClient: true, path: '/admin/ramen' })
  assert.ok(first)
  assert.equal(first, second)
  assert.equal(calls, 1)

  // キャッシュ済みでも公開ページや Preview モードでは null を返し、ファクトリも再実行しない
  assert.equal(await loader.get({ ...baseConfig, isClient: true, path: '/ramen' }), null)
  assert.equal(
    await loader.get({ ...baseConfig, previewMode: true, isClient: true, path: '/admin' }),
    null,
  )
  assert.equal(calls, 1)

  // reset 後は再生成される
  loader.reset()
  const third = await loader.get({ ...baseConfig, isClient: true, path: '/admin' })
  assert.ok(third)
  assert.notEqual(third, first)
  assert.equal(calls, 2)
})

test('遅延ローダーは並列呼び出しを 1 回に集約し、失敗時はキャッシュを破棄して再試行できる', async () => {
  let calls = 0
  let shouldFail = true
  const loader = createLazySupabaseClientLoader(async (config) => {
    calls += 1
    await Promise.resolve()
    if (shouldFail) throw new Error('load failed')
    return { id: calls, config }
  })

  await assert.rejects(
    () => loader.get({ ...baseConfig, isClient: true, path: '/login' }),
    /load failed/,
  )
  assert.equal(calls, 1)

  shouldFail = false
  const [a, b] = await Promise.all([
    loader.get({ ...baseConfig, isClient: true, path: '/admin/ramen' }),
    loader.get({ ...baseConfig, isClient: true, path: '/admin/article' }),
  ])
  assert.ok(a)
  assert.equal(a, b)
  assert.equal(calls, 2)
})
