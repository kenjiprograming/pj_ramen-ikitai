import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildSitemapEntries,
  buildSitemapXml,
  collectKeysetPages,
  escapeXml,
  formatLastmod,
  renderSitemapXml,
} from '../shared/utils/sitemap.ts'

test('escapeXml は XML 特殊文字をすべてエスケープする', () => {
  assert.equal(
    escapeXml('https://example.com/?a=1&b=<2>&c="3"&d=\'4\''),
    'https://example.com/?a=1&amp;b=&lt;2&gt;&amp;c=&quot;3&quot;&amp;d=&apos;4&apos;',
  )
})

test('formatLastmod は有効な日時を W3C Datetime に正規化し無効値は省略する', () => {
  assert.equal(formatLastmod('2026-04-01T12:34:56.789+00:00'), '2026-04-01T12:34:56Z')
  assert.equal(formatLastmod('2026-04-01T21:34:56+09:00'), '2026-04-01T12:34:56Z')
  assert.equal(formatLastmod('2026-04-01'), '2026-04-01')
  assert.equal(formatLastmod(new Date('2026-04-02T03:04:05.000Z')), '2026-04-02T03:04:05Z')

  assert.equal(formatLastmod(null), undefined)
  assert.equal(formatLastmod(undefined), undefined)
  assert.equal(formatLastmod(''), undefined)
  assert.equal(formatLastmod('   '), undefined)
  assert.equal(formatLastmod('not-a-date'), undefined)
  assert.equal(formatLastmod('2026-02-30'), undefined)
})

test('buildSitemapEntries は静的公開ページ・店舗詳細・公開済み記事のみを正規オリジンで生成する', () => {
  const entries = buildSitemapEntries({
    ramens: [
      { id: 10, updated_at: '2026-04-02T00:00:00Z' },
      { id: 2, updated_at: null },
      { id: 2, updated_at: '2026-04-03T00:00:00Z' },
      { id: 0, updated_at: '2026-04-01T00:00:00Z' },
      { id: -5, updated_at: '2026-04-01T00:00:00Z' },
    ],
    articles: [
      { id: 5, published: true, updated_at: '2026-04-05T10:00:00+09:00' },
      { id: 3, published: false, updated_at: '2026-04-04T00:00:00Z' },
      { id: 4, published: null, updated_at: '2026-04-04T00:00:00Z' },
      { id: 1, updated_at: '2026-04-01T00:00:00Z' },
    ],
  })

  assert.deepEqual(entries, [
    { loc: 'https://www.ramen-ikitai.com/ramen' },
    { loc: 'https://www.ramen-ikitai.com/article/ramen-list.html' },
    { loc: 'https://www.ramen-ikitai.com/site-policy' },
    { loc: 'https://www.ramen-ikitai.com/privacy-policy' },
    { loc: 'https://www.ramen-ikitai.com/detail/ramen-2.html' },
    { loc: 'https://www.ramen-ikitai.com/detail/ramen-10.html', lastmod: '2026-04-02T00:00:00Z' },
    { loc: 'https://www.ramen-ikitai.com/article/ramen-1.html', lastmod: '2026-04-01T00:00:00Z' },
    { loc: 'https://www.ramen-ikitai.com/article/ramen-5.html', lastmod: '2026-04-05T01:00:00Z' },
  ])
})

test('buildSitemapXml は下書き記事を除外し有効な XML を出力する', () => {
  const xml = buildSitemapXml({
    ramens: [{ id: 1, updated_at: '2026-04-01T00:00:00Z' }],
    articles: [
      { id: 2, published: true, updated_at: '2026-04-02T00:00:00Z' },
      { id: 99, published: false, updated_at: '2026-04-03T00:00:00Z' },
    ],
  })

  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>\n<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/)
  assert.match(xml, /<loc>https:\/\/www\.ramen-ikitai\.com\/ramen<\/loc>/)
  assert.match(xml, /<loc>https:\/\/www\.ramen-ikitai\.com\/article\/ramen-list\.html<\/loc>/)
  assert.match(xml, /<loc>https:\/\/www\.ramen-ikitai\.com\/site-policy<\/loc>/)
  assert.match(xml, /<loc>https:\/\/www\.ramen-ikitai\.com\/privacy-policy<\/loc>/)
  assert.match(xml, /<loc>https:\/\/www\.ramen-ikitai\.com\/detail\/ramen-1\.html<\/loc>\n\s*<lastmod>2026-04-01T00:00:00Z<\/lastmod>/)
  assert.match(xml, /<loc>https:\/\/www\.ramen-ikitai\.com\/article\/ramen-2\.html<\/loc>\n\s*<lastmod>2026-04-02T00:00:00Z<\/lastmod>/)
  assert.doesNotMatch(xml, /ramen-99\.html/)
  assert.doesNotMatch(xml, /\/admin/)
  assert.doesNotMatch(xml, /\/login/)
  assert.match(xml, /<\/urlset>\n$/)
})

test('Preview モード相当（引数なし）では静的公開ページのみを返す', () => {
  const xml = buildSitemapXml()
  const locMatches = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1])
  assert.deepEqual(locMatches, [
    'https://www.ramen-ikitai.com/ramen',
    'https://www.ramen-ikitai.com/article/ramen-list.html',
    'https://www.ramen-ikitai.com/site-policy',
    'https://www.ramen-ikitai.com/privacy-policy',
  ])
})

test('renderSitemapXml は特殊文字を含む URL を XML エスケープする', () => {
  const xml = renderSitemapXml([
    { loc: 'https://www.ramen-ikitai.com/ramen?a=1&b=2', lastmod: '2026-04-01' },
  ])
  assert.match(xml, /<loc>https:\/\/www\.ramen-ikitai\.com\/ramen\?a=1&amp;b=2<\/loc>/)
  assert.match(xml, /<lastmod>2026-04-01<\/lastmod>/)
})

test('collectKeysetPages は 1000 件超のデータをページング取得できる', async () => {
  const total = 2350
  const allRows = Array.from({ length: total }, (_, index) => ({ id: index + 1 }))
  const calls = []

  const collected = await collectKeysetPages(async (lastId, pageSize) => {
    calls.push({ lastId, pageSize })
    return allRows.filter(row => row.id > lastId).slice(0, pageSize)
  }, 1000)

  assert.equal(collected.length, total)
  assert.equal(collected[0]?.id, 1)
  assert.equal(collected[total - 1]?.id, total)
  assert.deepEqual(calls, [
    { lastId: 0, pageSize: 1000 },
    { lastId: 1000, pageSize: 1000 },
    { lastId: 2000, pageSize: 1000 },
  ])
})

test('collectKeysetPages はちょうど pageSize の倍数のときも正常終了する', async () => {
  const allRows = Array.from({ length: 2000 }, (_, index) => ({ id: index + 1 }))
  const collected = await collectKeysetPages(
    async (lastId, pageSize) => allRows.filter(row => row.id > lastId).slice(0, pageSize),
    1000,
  )
  assert.equal(collected.length, 2000)
})
