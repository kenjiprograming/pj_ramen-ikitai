export const ADMIN_TABLES = ['ramens', 'articles', 'shops'] as const
export type AdminTable = (typeof ADMIN_TABLES)[number]

export const ADMIN_PAGE_SIZE = 50
export const MAX_ADMIN_SEARCH_TERMS = 10

export const ARTICLE_PUBLISHED_FILTERS = ['all', 'published', 'draft'] as const
export type ArticlePublishedFilter = (typeof ARTICLE_PUBLISHED_FILTERS)[number]

export interface AdminListFilter {
  keyword: string
  published: ArticlePublishedFilter
}

export interface AdminSearchMeta {
  columns: readonly string[]
  placeholder: string
  supportsPublishedFilter: boolean
}

export interface AdminListQueryPlan {
  table: AdminTable
  filter: AdminListFilter
  page: number
  pageSize: number
  offset: number
  rangeFrom: number
  rangeTo: number
  orFilters: string[]
  publishedFilter: boolean | null
  hasActiveFilter: boolean
}

export interface AdminPaginationState {
  page: number
  pageNumber: number
  totalPages: number
  totalCount: number
  start: number
  end: number
  hasPrev: boolean
  hasNext: boolean
}

export const ADMIN_SEARCH_META: Readonly<Record<AdminTable, AdminSearchMeta>> = {
  ramens: {
    columns: ['name', 'address', 'type', 'taste'],
    placeholder: '店名・住所・系統・味で検索',
    supportsPublishedFilter: false,
  },
  articles: {
    columns: ['title', 'content'],
    placeholder: 'タイトル・本文で検索',
    supportsPublishedFilter: true,
  },
  shops: {
    columns: ['name', 'address'],
    placeholder: '店名・住所で検索',
    supportsPublishedFilter: false,
  },
}

export const ARTICLE_PUBLISHED_FILTER_OPTIONS: readonly {
  value: ArticlePublishedFilter
  label: string
}[] = [
  { value: 'all', label: 'すべて' },
  { value: 'published', label: '公開中' },
  { value: 'draft', label: '下書き' },
]

function firstQueryString(value: unknown): string {
  if (typeof value === 'string') return value.trim()
  if (Array.isArray(value)) {
    const first = value.find((item): item is string => typeof item === 'string')
    return first ? first.trim() : ''
  }
  return ''
}

export function normalizeArticlePublishedFilter(value: unknown): ArticlePublishedFilter {
  if (value === 'published' || value === 'draft') return value
  return 'all'
}

export function normalizeAdminListFilter(
  table: AdminTable,
  input?: Partial<Record<'keyword' | 'published', unknown>>,
): AdminListFilter {
  const keyword = typeof input?.keyword === 'string' ? input.keyword.trim() : ''
  const published = ADMIN_SEARCH_META[table].supportsPublishedFilter
    ? normalizeArticlePublishedFilter(input?.published)
    : 'all'
  return { keyword, published }
}

export function hasActiveAdminFilter(table: AdminTable, filter: AdminListFilter): boolean {
  const normalized = normalizeAdminListFilter(table, filter)
  return normalized.keyword.length > 0 || normalized.published !== 'all'
}

export function splitAdminSearchTerms(keyword: string): string[] {
  const trimmed = keyword.trim()
  if (!trimmed) return []
  const unique: string[] = []
  for (const term of trimmed.split(/\s+/)) {
    if (!term || unique.includes(term)) continue
    unique.push(term)
    if (unique.length >= MAX_ADMIN_SEARCH_TERMS) break
  }
  return unique
}

/**
 * PostgreSQL ILIKE のワイルドカード・エスケープ文字をリテラル一致用にエスケープする。
 */
export function escapeLikePattern(value: string): string {
  return value
    .replaceAll('\\', '\\\\')
    .replaceAll('%', '\\%')
    .replaceAll('_', '\\_')
}

/**
 * PostgREST の logic tree（or / and）内で予約文字（, ( ) " \）が構文破壊しないよう
 * ダブルクォートで囲み内部をエスケープする。
 */
export function quotePostgrestLogicValue(value: string): string {
  const escaped = value
    .replaceAll('\\', '\\\\')
    .replaceAll('"', '\\"')
  return `"${escaped}"`
}

export function buildAdminSearchOrFilters(table: AdminTable, keyword: string): string[] {
  const columns = ADMIN_SEARCH_META[table].columns
  const terms = splitAdminSearchTerms(keyword)
  return terms.map((term) => {
    const pattern = `%${escapeLikePattern(term)}%`
    const quoted = quotePostgrestLogicValue(pattern)
    return columns.map(column => `${column}.ilike.${quoted}`).join(',')
  })
}

export function resolvePublishedFilterValue(
  table: AdminTable,
  published: ArticlePublishedFilter,
): boolean | null {
  if (!ADMIN_SEARCH_META[table].supportsPublishedFilter) return null
  if (published === 'published') return true
  if (published === 'draft') return false
  return null
}

export function buildAdminListQueryPlan(
  table: AdminTable,
  rawFilter: Partial<Record<'keyword' | 'published', unknown>> = {},
  rawPage = 0,
  rawPageSize = ADMIN_PAGE_SIZE,
): AdminListQueryPlan {
  const filter = normalizeAdminListFilter(table, rawFilter)
  const pageSize = Number.isInteger(rawPageSize) && rawPageSize > 0 ? rawPageSize : ADMIN_PAGE_SIZE
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 0
  const offset = page * pageSize

  return {
    table,
    filter,
    page,
    pageSize,
    offset,
    rangeFrom: offset,
    rangeTo: offset + pageSize - 1,
    orFilters: buildAdminSearchOrFilters(table, filter.keyword),
    publishedFilter: resolvePublishedFilterValue(table, filter.published),
    hasActiveFilter: hasActiveAdminFilter(table, filter),
  }
}

export function calculateAdminPagination(input: {
  page: number
  pageSize?: number
  totalCount: number
  rowCount: number
}): AdminPaginationState {
  const pageSize = Number.isInteger(input.pageSize) && (input.pageSize ?? 0) > 0
    ? input.pageSize!
    : ADMIN_PAGE_SIZE
  const totalCount = Number.isFinite(input.totalCount) ? Math.max(0, Math.floor(input.totalCount)) : 0
  const page = Number.isInteger(input.page) && input.page > 0 ? input.page : 0
  const rowCount = Number.isFinite(input.rowCount) ? Math.max(0, Math.floor(input.rowCount)) : 0
  const totalPages = totalCount === 0 ? 0 : Math.ceil(totalCount / pageSize)
  const offset = page * pageSize
  const start = rowCount === 0 ? 0 : offset + 1
  const end = rowCount === 0 ? 0 : offset + rowCount

  return {
    page,
    pageNumber: page + 1,
    totalPages,
    totalCount,
    start,
    end,
    hasPrev: page > 0,
    hasNext: totalCount > 0 && offset + rowCount < totalCount,
  }
}

export function parseAdminListRouteQuery(
  table: AdminTable,
  rawQuery: Record<string, unknown> = {},
): AdminListFilter {
  return normalizeAdminListFilter(table, {
    keyword: firstQueryString(rawQuery.q),
    published: firstQueryString(rawQuery.status),
  })
}

export function buildAdminListRouteQuery(
  table: AdminTable,
  filter: AdminListFilter,
): Record<string, string> {
  const normalized = normalizeAdminListFilter(table, filter)
  const query: Record<string, string> = {}
  if (normalized.keyword) query.q = normalized.keyword
  if (ADMIN_SEARCH_META[table].supportsPublishedFilter && normalized.published !== 'all') {
    query.status = normalized.published
  }
  return query
}
