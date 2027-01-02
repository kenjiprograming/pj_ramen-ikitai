import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildArticleDescription,
  buildCanonicalUrl,
  buildRamenDescription,
  DEFAULT_OG_IMAGE_URL,
  RAMEN_FALLBACK_IMAGE_PATH,
  RAMEN_FALLBACK_IMAGE_URL,
  resolveAbsoluteUrl,
  SITE_NAME,
  SITE_ORIGIN,
  stripHtmlToText,
  truncateText,
} from '../shared/utils/seo/format.ts'
import {
  buildNoIndexHead,
  buildPageHead,
  buildSearchSeo,
  NOINDEX_ROBOTS,
  SEARCH_ROBOTS,
} from '../shared/utils/seo/head.ts'
import {
  buildArticleJsonLd,
  buildRestaurantJsonLd,
  serializeJsonLd,
} from '../shared/utils/seo/jsonLd.ts'

const sampleRamen = {
  id: 42,
  name: '浜松麺屋 テスト軒',
  address: '浜松市中央区砂山町1-2-3',
  type: '濃厚細麺（博多・熊本等）',
  taste: '豚骨',
  url: 'https://example.com/ramen-42',
  image: 'ramens/42.jpg',
  time_open: '11:00:00',
  time_close: '14:30:00',
  time_open_2: '17:30:00',
  time_close_2: '21:00:00',
  day_close: ['水'],
  date_open: '2026-04-01',
  hours_note: null,
  verified_at: null,
}

test('buildCanonicalUrl は本番正規オリジンを基準にパスを正規化しクエリ・フラグメントを除去する', () => {
  assert.equal(SITE_ORIGIN, 'https://www.ramen-ikitai.com')
  assert.equal(buildCanonicalUrl('/ramen'), 'https://www.ramen-ikitai.com/ramen')
  assert.equal(buildCanonicalUrl('ramen/'), 'https://www.ramen-ikitai.com/ramen')
  assert.equal(buildCanonicalUrl('/ramen/search?taste=%E5%A1%A9#top'), 'https://www.ramen-ikitai.com/ramen/search')
  assert.equal(buildCanonicalUrl('/detail/ramen-42.html'), 'https://www.ramen-ikitai.com/detail/ramen-42.html')
  assert.equal(buildCanonicalUrl('/article/ramen-list.html'), 'https://www.ramen-ikitai.com/article/ramen-list.html')
  assert.equal(buildCanonicalUrl('/'), 'https://www.ramen-ikitai.com/')
  assert.equal(buildCanonicalUrl('//evil.example/path'), 'https://www.ramen-ikitai.com/evil.example/path')
})

test('resolveAbsoluteUrl は絶対 URL・ルート相対パスを解決し、不正値や未設定時はフォールバックを返す', () => {
  assert.equal(
    resolveAbsoluteUrl('https://cdn.example.com/storage/ramen.jpg'),
    'https://cdn.example.com/storage/ramen.jpg',
  )
  assert.equal(resolveAbsoluteUrl('/image/noimg.png'), RAMEN_FALLBACK_IMAGE_URL)
  assert.equal(resolveAbsoluteUrl(null), DEFAULT_OG_IMAGE_URL)
  assert.equal(resolveAbsoluteUrl(undefined, RAMEN_FALLBACK_IMAGE_PATH), RAMEN_FALLBACK_IMAGE_URL)
  assert.equal(resolveAbsoluteUrl('javascript:alert(1)', RAMEN_FALLBACK_IMAGE_PATH), RAMEN_FALLBACK_IMAGE_URL)
  assert.equal(resolveAbsoluteUrl('//evil.example/a.png', RAMEN_FALLBACK_IMAGE_PATH), RAMEN_FALLBACK_IMAGE_URL)
})

test('stripHtmlToText と buildArticleDescription は HTML タグ・改行を整形し文字参照を安全に復元する', () => {
  const html = `
    <h2>浜松の塩ラーメン</h2>
    <p>透き通るスープと\n細麺が&amp;絶妙です。</p>
    <p>魚介&lt;ダシ&gt;の香り &amp;lt;注目&amp;gt; &#x1F35C;</p>
    <script>alert('xss')</script>
    <style>.a { color: red; }</style>
    <!-- secret comment -->
  `
  assert.equal(
    stripHtmlToText(html),
    '浜松の塩ラーメン 透き通るスープと 細麺が&絶妙です。 魚介<ダシ>の香り &lt;注目&gt; 🍜',
  )

  const longText = '麺'.repeat(119) + '🍜店'
  assert.equal(truncateText(longText, 120), '麺'.repeat(119) + '…')
  assert.equal(Array.from(truncateText(longText, 120)).length, 120)

  const exactText = '麺'.repeat(119) + '🍜'
  assert.equal(truncateText(exactText, 120), exactText)

  assert.equal(
    buildArticleDescription('<p>   <br> </p>', 'おすすめの醤油ラーメン'),
    '浜松市のラーメンコラム「おすすめの醤油ラーメン」の記事です。',
  )
})

test('buildRamenDescription は店名・系統・味・住所を含む説明文を生成する', () => {
  const description = buildRamenDescription(sampleRamen)
  assert.match(description, /浜松麺屋 テスト軒/)
  assert.match(description, /濃厚細麺（博多・熊本等）・豚骨/)
  assert.match(description, /浜松市中央区砂山町1-2-3/)
})

test('buildSearchSeo は検索条件をタイトル・説明文に反映しつつ canonical を /ramen/search、robots を noindex, follow に固定する', () => {
  const empty = buildSearchSeo({})
  assert.equal(empty.title, '検索 | ラーメンイキタイ')
  assert.equal(empty.canonicalPath, '/ramen/search')
  assert.equal(empty.robots, SEARCH_ROBOTS)

  const byKeyword = buildSearchSeo({ all: '中央区 味噌' })
  assert.equal(byKeyword.title, '「中央区 味噌」の検索結果 | ラーメンイキタイ')
  assert.match(byKeyword.description, /「中央区 味噌」/)
  assert.equal(byKeyword.canonicalPath, '/ramen/search')
  assert.equal(byKeyword.robots, 'noindex, follow')

  const byOpenNow = buildSearchSeo({ open_now: 'true' })
  assert.equal(byOpenNow.title, '現在営業中の検索結果 | ラーメンイキタイ')

  const byTaste = buildSearchSeo({ taste: ['塩', '醤油'] })
  assert.equal(byTaste.title, '味：塩の検索結果 | ラーメンイキタイ')

  const compound = buildSearchSeo({ all: '中央区', taste: '味噌', open_now: 'true' })
  assert.equal(compound.title, '「中央区」・味：味噌・現在営業中の検索結果 | ラーメンイキタイ')
  assert.match(compound.description, /「中央区」・味：味噌・現在営業中/)
  assert.equal(compound.canonicalPath, '/ramen/search')
  assert.equal(compound.robots, SEARCH_ROBOTS)

  const compoundWithTime = buildSearchSeo({
    all: '駅前',
    type: '濃厚太麺',
    taste: '豚骨',
    time: '19:00',
    open_now: 'true',
  })
  assert.equal(
    compoundWithTime.title,
    '「駅前」・系統：濃厚太麺・味：豚骨・営業時間：19:00・現在営業中の検索結果 | ラーメンイキタイ',
  )
  assert.match(compoundWithTime.description, /「駅前」・系統：濃厚太麺・味：豚骨・営業時間：19:00・現在営業中/)

  const ignoresEmptyAndFalse = buildSearchSeo({ all: '   ', type: '', taste: '塩', time: '', open_now: 'false' })
  assert.equal(ignoresEmptyAndFalse.title, '味：塩の検索結果 | ラーメンイキタイ')
})

test('buildRestaurantJsonLd は Restaurant 構造化データを生成し、画像未設定時は noimg.png を使用する', () => {
  const withImage = buildRestaurantJsonLd(sampleRamen, {
    imageUrl: 'https://project.supabase.co/storage/v1/object/public/ramen-images/ramens/42.jpg',
  })
  assert.equal(withImage['@context'], 'https://schema.org')
  assert.equal(withImage['@type'], 'Restaurant')
  assert.equal(withImage.name, sampleRamen.name)
  assert.equal(withImage.url, 'https://www.ramen-ikitai.com/detail/ramen-42.html')
  assert.equal(withImage.image, 'https://project.supabase.co/storage/v1/object/public/ramen-images/ramens/42.jpg')
  assert.deepEqual(withImage.servesCuisine, ['ラーメン', '濃厚細麺（博多・熊本等）', '豚骨'])
  assert.deepEqual(withImage.address, {
    '@type': 'PostalAddress',
    'streetAddress': '浜松市中央区砂山町1-2-3',
    'addressLocality': '浜松市',
    'addressRegion': '静岡県',
    'addressCountry': 'JP',
  })
  assert.equal(withImage.sameAs, 'https://example.com/ramen-42')
  assert.deepEqual(withImage.openingHoursSpecification, [
    {
      '@type': 'OpeningHoursSpecification',
      'dayOfWeek': ['Monday', 'Tuesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      'opens': '11:00',
      'closes': '14:30',
    },
    {
      '@type': 'OpeningHoursSpecification',
      'dayOfWeek': ['Monday', 'Tuesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      'opens': '17:30',
      'closes': '21:00',
    },
  ])

  const withoutImage = buildRestaurantJsonLd({
    ...sampleRamen,
    image: null,
    url: 'javascript:alert(1)',
    time_open_2: null,
    time_close_2: null,
  })
  assert.equal(withoutImage.image, RAMEN_FALLBACK_IMAGE_URL)
  assert.equal('sameAs' in withoutImage, false)
  assert.equal(Array.isArray(withoutImage.openingHoursSpecification) && withoutImage.openingHoursSpecification.length, 1)
})

test('buildArticleJsonLd は Article 構造化データを生成する', () => {
  const jsonLd = buildArticleJsonLd({
    id: 7,
    title: '浜松で楽しむ朝ラー特集',
    content: '<p>朝から食べられる浜松市のラーメン店を紹介します。</p>',
    updated_at: '2026-12-01T09:00:00+09:00',
  })
  assert.equal(jsonLd['@context'], 'https://schema.org')
  assert.equal(jsonLd['@type'], 'Article')
  assert.equal(jsonLd.headline, '浜松で楽しむ朝ラー特集')
  assert.equal(jsonLd.description, '朝から食べられる浜松市のラーメン店を紹介します。')
  assert.equal(jsonLd.url, 'https://www.ramen-ikitai.com/article/ramen-7.html')
  assert.deepEqual(jsonLd.mainEntityOfPage, {
    '@type': 'WebPage',
    '@id': 'https://www.ramen-ikitai.com/article/ramen-7.html',
  })
  assert.equal(jsonLd.image, DEFAULT_OG_IMAGE_URL)
  assert.equal(jsonLd.dateModified, '2026-12-01T00:00:00.000Z')
  assert.equal(jsonLd.inLanguage, 'ja')
})

test('serializeJsonLd は script 閉じタグや HTML 記号・行区切り文字をエスケープしつつ有効な JSON を維持する', () => {
  const payload = {
    name: '麺 & 塩 </script><script>alert(1)</script><!-- -->\u2028\u2029',
  }
  const serialized = serializeJsonLd(payload)
  assert.equal(serialized.includes('</script>'), false)
  assert.equal(serialized.includes('<'), false)
  assert.equal(serialized.includes('>'), false)
  assert.equal(serialized.includes('&'), false)
  assert.equal(serialized.includes('\u2028'), false)
  assert.equal(serialized.includes('\u2029'), false)
  assert.deepEqual(JSON.parse(serialized), payload)
})

test('buildPageHead と buildNoIndexHead は必要な OGP・canonical・JSON-LD・noindex メタを生成する', () => {
  const restaurantJsonLd = buildRestaurantJsonLd(sampleRamen)
  const head = buildPageHead({
    title: `${sampleRamen.name} | ラーメンイキタイ`,
    description: buildRamenDescription(sampleRamen),
    path: `/detail/ramen-${sampleRamen.id}.html?ref=share`,
    type: 'website',
    image: null,
    fallbackImagePath: RAMEN_FALLBACK_IMAGE_PATH,
    jsonLd: restaurantJsonLd,
  })

  assert.equal(head.title, '浜松麺屋 テスト軒 | ラーメンイキタイ')
  assert.deepEqual(head.link, [
    { key: 'canonical', rel: 'canonical', href: 'https://www.ramen-ikitai.com/detail/ramen-42.html' },
  ])

  const metaByName = Object.fromEntries(head.meta.filter(m => m.name).map(m => [m.name, m.content]))
  const metaByProp = Object.fromEntries(head.meta.filter(m => m.property).map(m => [m.property, m.content]))
  assert.match(metaByName.description ?? '', /浜松麺屋 テスト軒/)
  assert.equal(metaByName['twitter:card'], 'summary_large_image')
  assert.equal(metaByProp['og:site_name'], SITE_NAME)
  assert.equal(metaByProp['og:type'], 'website')
  assert.equal(metaByProp['og:title'], '浜松麺屋 テスト軒 | ラーメンイキタイ')
  assert.equal(metaByProp['og:url'], 'https://www.ramen-ikitai.com/detail/ramen-42.html')
  assert.equal(metaByProp['og:image'], RAMEN_FALLBACK_IMAGE_URL)
  assert.equal(metaByProp['og:description'], metaByName.description)
  assert.equal(head.script?.length, 1)
  assert.equal(head.script?.[0]?.type, 'application/ld+json')
  assert.deepEqual(JSON.parse(head.script?.[0]?.textContent ?? '{}'), restaurantJsonLd)

  const noIndex = buildNoIndexHead('管理者ログイン | ラーメンイキタイ')
  assert.equal(noIndex.title, '管理者ログイン | ラーメンイキタイ')
  assert.deepEqual(noIndex.meta, [{ name: 'robots', content: NOINDEX_ROBOTS }])
})
