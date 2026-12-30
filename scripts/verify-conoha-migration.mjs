import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createClient } from '@supabase/supabase-js'

const bucket = 'ramen-images'
const emptyTables = ['shops', 'categories', 'keywords', 'items', 'payments', 'item_keyword', 'payment_shop']

function requireEnv(name) {
  const value = process.env[name]?.trim()
  if (!value) throw new Error(`Missing required environment variable: ${name}`)
  return value
}

function makeClient(url, key) {
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
}

async function fetchAllIds(client, table, extraColumns = []) {
  const columns = ['id', ...extraColumns].join(', ')
  const { data, error } = await client.from(table).select(columns).order('id', { ascending: true })
  if (error) throw new Error(`Query failed on ${table}: ${error.message}`)
  return data ?? []
}

async function verifyImages(baseUrl, images) {
  const normalized = baseUrl.replace(/\/+$/, '')
  for (const item of images) {
    const encoded = item.path.split('/').map(encodeURIComponent).join('/')
    const url = `${normalized}/storage/v1/object/public/${bucket}/${encoded}`
    const response = await fetch(url)
    assert.equal(response.status, 200, `Image HTTP status mismatch for ${item.path}: ${response.status}`)
    const contentType = response.headers.get('content-type') ?? ''
    assert.ok(contentType.startsWith('image/'), `Unexpected content-type for ${item.path}: ${contentType}`)
    const body = Buffer.from(await response.arrayBuffer())
    assert.equal(body.length, item.size, `Image size mismatch for ${item.path}`)
    const sha256 = createHash('sha256').update(body).digest('hex')
    assert.equal(sha256, item.sha256, `Image sha256 mismatch for ${item.path}`)
  }
}

async function verifyApp(appBaseUrl, manifest) {
  const base = appBaseUrl.replace(/\/+$/, '')
  const expectOk = [
    '/ramen',
    `/detail/ramen-${manifest.ramen_ids[0]}.html`,
    `/detail/ramen-${manifest.ramen_ids[manifest.ramen_ids.length - 1]}.html`,
    '/article/ramen-list.html',
    `/article/ramen-${manifest.published_article_ids[0]}.html`,
    `/article/ramen-${manifest.published_article_ids[manifest.published_article_ids.length - 1]}.html`,
    '/pdf/site-policy.pdf',
    '/pdf/privacy-policy.pdf',
    '/favicon.ico',
  ]
  for (const path of expectOk) {
    const response = await fetch(`${base}${path}`)
    assert.equal(response.status, 200, `Expected 200 for ${path}, got ${response.status}`)
  }
  for (const draftId of manifest.draft_article_ids) {
    const path = `/article/ramen-${draftId}.html`
    const response = await fetch(`${base}${path}`)
    assert.equal(response.status, 404, `Expected 404 for draft ${path}, got ${response.status}`)
  }
}

async function main() {
  const outputDir = process.argv[2]
  if (!outputDir) throw new Error('Usage: node scripts/verify-conoha-migration.mjs <output-dir>')

  const url = requireEnv('SUPABASE_URL')
  const publishableKey = requireEnv('SUPABASE_PUBLISHABLE_KEY')
  const adminKey = process.env.SUPABASE_ADMIN_KEY?.trim()
  const appBaseUrl = process.env.APP_BASE_URL?.trim()

  const manifest = JSON.parse(await readFile(join(outputDir, 'manifest.json'), 'utf8'))

  const publicClient = makeClient(url, publishableKey)
  const publicRamens = await fetchAllIds(publicClient, 'ramens', ['image'])
  assert.deepEqual(publicRamens.map(row => row.id), manifest.ramen_ids, 'Public ramen IDs mismatch')
  const expectedImages = new Map(manifest.images.map(item => [item.ramen_id, item.path]))
  for (const row of publicRamens) {
    assert.equal(row.image, expectedImages.get(row.id) ?? null, `Image path mismatch for ramen ${row.id}`)
  }

  const publicArticles = await fetchAllIds(publicClient, 'articles', ['published'])
  assert.deepEqual(publicArticles.map(row => row.id), manifest.published_article_ids, 'Public article IDs mismatch')
  assert.ok(publicArticles.every(row => row.published === true), 'Unpublished article leaked to anon')

  if (adminKey) {
    const adminClient = makeClient(url, adminKey)
    const adminRamens = await fetchAllIds(adminClient, 'ramens')
    assert.deepEqual(adminRamens.map(row => row.id), manifest.ramen_ids, 'Admin ramen IDs mismatch')

    const adminArticles = await fetchAllIds(adminClient, 'articles', ['published'])
    const allExpectedArticleIds = [...manifest.published_article_ids, ...manifest.draft_article_ids].sort((a, b) => a - b)
    assert.deepEqual(adminArticles.map(row => row.id), allExpectedArticleIds, 'Admin article IDs mismatch')
    assert.deepEqual(
      adminArticles.filter(row => !row.published).map(row => row.id),
      manifest.draft_article_ids,
      'Draft article IDs mismatch',
    )

    for (const table of emptyTables) {
      const { count, error } = await adminClient.from(table).select('id', { count: 'exact', head: true })
      if (error) throw new Error(`Count failed on ${table}: ${error.message}`)
      assert.equal(count, 0, `Expected empty table ${table}, got ${count}`)
    }
  }

  await verifyImages(url, manifest.images)
  if (appBaseUrl) await verifyApp(appBaseUrl, manifest)

  console.log(JSON.stringify({
    ramens: manifest.ramen_ids.length,
    published_articles: manifest.published_article_ids.length,
    draft_articles: manifest.draft_article_ids,
    images_verified: manifest.images.length,
    admin_checked: Boolean(adminKey),
    app_checked: Boolean(appBaseUrl),
  }))
}

await main()
