import assert from 'node:assert/strict'
import test from 'node:test'
import {
  ADMIN_PAGE_SIZE,
  ADMIN_SEARCH_META,
  MAX_ADMIN_SEARCH_TERMS,
  buildAdminListQueryPlan,
  buildAdminListRouteQuery,
  buildAdminSearchOrFilters,
  calculateAdminPagination,
  escapeLikePattern,
  hasActiveAdminFilter,
  normalizeAdminListFilter,
  normalizeArticlePublishedFilter,
  parseAdminListRouteQuery,
  quotePostgrestLogicValue,
  splitAdminSearchTerms,
} from '../shared/utils/adminList.ts'

test('公開状態フィルタの正規化は published / draft 以外を all にフォールバックする', () => {
  assert.equal(normalizeArticlePublishedFilter('all'), 'all')
  assert.equal(normalizeArticlePublishedFilter('published'), 'published')
  assert.equal(normalizeArticlePublishedFilter('draft'), 'draft')
  assert.equal(normalizeArticlePublishedFilter('unknown'), 'all')
  assert.equal(normalizeArticlePublishedFilter(undefined), 'all')
  assert.equal(normalizeArticlePublishedFilter(true), 'all')
})

test('フィルタ正規化は前後空白を除去し、記事以外のセクションでは公開状態フィルタを無効化する', () => {
  assert.deepEqual(
    normalizeAdminListFilter('articles', { keyword: '  浜松 塩  ', published: 'draft' }),
    { keyword: '浜松 塩', published: 'draft' },
  )
  assert.deepEqual(
    normalizeAdminListFilter('ramens', { keyword: '  家系 ', published: 'published' }),
    { keyword: '家系', published: 'all' },
  )
  assert.deepEqual(
    normalizeAdminListFilter('shops', { keyword: '   ', published: 'draft' }),
    { keyword: '', published: 'all' },
  )
})

test('hasActiveAdminFilter はキーワードまたは記事の公開状態指定があるときのみ true を返す', () => {
  assert.equal(hasActiveAdminFilter('articles', { keyword: '', published: 'all' }), false)
  assert.equal(hasActiveAdminFilter('articles', { keyword: '   ', published: 'all' }), false)
  assert.equal(hasActiveAdminFilter('articles', { keyword: '塩', published: 'all' }), true)
  assert.equal(hasActiveAdminFilter('articles', { keyword: '', published: 'published' }), true)
  assert.equal(hasActiveAdminFilter('articles', { keyword: '', published: 'draft' }), true)
  assert.equal(hasActiveAdminFilter('ramens', { keyword: '', published: 'draft' }), false)
  assert.equal(hasActiveAdminFilter('shops', { keyword: '中区', published: 'all' }), true)
})

test('検索語分割は半角・全角スペースで分割し重複排除と上限適用を行う', () => {
  assert.deepEqual(splitAdminSearchTerms(''), [])
  assert.deepEqual(splitAdminSearchTerms('  \u3000  '), [])
  assert.deepEqual(splitAdminSearchTerms('浜松\u3000塩  浜松\t濃厚'), ['浜松', '塩', '濃厚'])

  const manyTerms = Array.from({ length: MAX_ADMIN_SEARCH_TERMS + 5 }, (_, i) => `語${i}`).join(' ')
  assert.equal(splitAdminSearchTerms(manyTerms).length, MAX_ADMIN_SEARCH_TERMS)
})

test('escapeLikePattern と quotePostgrestLogicValue は SQL LIKE 記号と PostgREST 予約文字を安全にエスケープする', () => {
  assert.equal(escapeLikePattern('100%_test\\path'), '100\\%\\_test\\\\path')
  assert.equal(
    quotePostgrestLogicValue('%a,b(c)"d\\e%'),
    '"%a,b(c)\\"d\\\\e%"',
  )
})

test('buildAdminSearchOrFilters はテーブル別の対象カラムで安全な PostgREST or 条件を生成する', () => {
  assert.deepEqual(buildAdminSearchOrFilters('shops', '  '), [])

  assert.deepEqual(
    buildAdminSearchOrFilters('shops', '浜松駅 駐車場'),
    [
      'name.ilike."%浜松駅%",address.ilike."%浜松駅%"',
      'name.ilike."%駐車場%",address.ilike."%駐車場%"',
    ],
  )

  assert.deepEqual(
    buildAdminSearchOrFilters('ramens', '塩'),
    ['name.ilike."%塩%",address.ilike."%塩%",type.ilike."%塩%",taste.ilike."%塩%"'],
  )

  assert.deepEqual(
    buildAdminSearchOrFilters('articles', '特集'),
    ['title.ilike."%特集%",content.ilike."%特集%"'],
  )

  // PostgREST の logic tree 構文破壊・ILIKE ワイルドカード悪用を防ぐ
  const injection = 'a,id.eq.1)or(id.gt.0%_"\\x'
  const [clause] = buildAdminSearchOrFilters('shops', injection)
  assert.equal(
    clause,
    'name.ilike."%a,id.eq.1)or(id.gt.0\\\\%\\\\_\\"\\\\\\\\x%",address.ilike."%a,id.eq.1)or(id.gt.0\\\\%\\\\_\\"\\\\\\\\x%"',
  )
  assert.equal(ADMIN_SEARCH_META.shops.columns.length, 2)
})

test('buildAdminListQueryPlan は 50 件ページング範囲・公開状態・検索条件を整合させて組み立てる', () => {
  const firstPage = buildAdminListQueryPlan('articles', { keyword: '塩', published: 'published' }, 0)
  assert.equal(firstPage.page, 0)
  assert.equal(firstPage.pageSize, ADMIN_PAGE_SIZE)
  assert.equal(firstPage.offset, 0)
  assert.equal(firstPage.rangeFrom, 0)
  assert.equal(firstPage.rangeTo, 49)
  assert.equal(firstPage.publishedFilter, true)
  assert.equal(firstPage.hasActiveFilter, true)
  assert.deepEqual(firstPage.orFilters, ['title.ilike."%塩%",content.ilike."%塩%"'])

  const draftSecondPage = buildAdminListQueryPlan('articles', { published: 'draft' }, 2)
  assert.equal(draftSecondPage.page, 2)
  assert.equal(draftSecondPage.offset, 100)
  assert.equal(draftSecondPage.rangeFrom, 100)
  assert.equal(draftSecondPage.rangeTo, 149)
  assert.equal(draftSecondPage.publishedFilter, false)
  assert.equal(draftSecondPage.hasActiveFilter, true)

  // 不正なページ番号は 0 ページ目に補正し、ramens では publishedFilter を適用しない
  const clamped = buildAdminListQueryPlan('ramens', { published: 'draft' }, -3)
  assert.equal(clamped.page, 0)
  assert.equal(clamped.rangeFrom, 0)
  assert.equal(clamped.rangeTo, 49)
  assert.equal(clamped.publishedFilter, null)
  assert.equal(clamped.hasActiveFilter, false)
})

test('calculateAdminPagination は 0 件・境界値・複数ページで表示範囲と前後遷移可否を正しく計算する', () => {
  assert.deepEqual(
    calculateAdminPagination({ page: 0, totalCount: 0, rowCount: 0 }),
    {
      page: 0,
      pageNumber: 1,
      totalPages: 0,
      totalCount: 0,
      start: 0,
      end: 0,
      hasPrev: false,
      hasNext: false,
    },
  )

  assert.deepEqual(
    calculateAdminPagination({ page: 0, totalCount: 50, rowCount: 50 }),
    {
      page: 0,
      pageNumber: 1,
      totalPages: 1,
      totalCount: 50,
      start: 1,
      end: 50,
      hasPrev: false,
      hasNext: false,
    },
  )

  assert.deepEqual(
    calculateAdminPagination({ page: 0, totalCount: 51, rowCount: 50 }),
    {
      page: 0,
      pageNumber: 1,
      totalPages: 2,
      totalCount: 51,
      start: 1,
      end: 50,
      hasPrev: false,
      hasNext: true,
    },
  )

  assert.deepEqual(
    calculateAdminPagination({ page: 1, totalCount: 51, rowCount: 1 }),
    {
      page: 1,
      pageNumber: 2,
      totalPages: 2,
      totalCount: 51,
      start: 51,
      end: 51,
      hasPrev: true,
      hasNext: false,
    },
  )
})

test('URL クエリの解釈と構築はデフォルト値を省略しセクション種別に応じて安全に処理する', () => {
  assert.deepEqual(
    parseAdminListRouteQuery('articles', { q: ['  浜松 ', 'ignored'], status: 'draft' }),
    { keyword: '浜松', published: 'draft' },
  )
  assert.deepEqual(
    parseAdminListRouteQuery('shops', { q: '中区', status: 'published' }),
    { keyword: '中区', published: 'all' },
  )

  assert.deepEqual(
    buildAdminListRouteQuery('articles', { keyword: '塩', published: 'published' }),
    { q: '塩', status: 'published' },
  )
  assert.deepEqual(
    buildAdminListRouteQuery('articles', { keyword: '', published: 'all' }),
    {},
  )
  assert.deepEqual(
    buildAdminListRouteQuery('ramens', { keyword: '濃厚', published: 'draft' }),
    { q: '濃厚' },
  )
})
