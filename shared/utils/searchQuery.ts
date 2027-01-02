export const SEARCH_QUERY_KEYS = ['all', 'type', 'taste', 'time', 'open_now'] as const
export type SearchQueryKey = (typeof SEARCH_QUERY_KEYS)[number]

export type NormalizedSearchQuery = Partial<Record<SearchQueryKey, string>>

export interface ParsedSearchQuery {
  valid: boolean
  query: NormalizedSearchQuery
}

export interface SearchCondition {
  key: SearchQueryKey
  value: string
  label: string
}

export const SEARCH_TIME_PATTERN = /^(?:[01]?\d|2[0-3]):[0-5]\d$/

const ALLOWED_KEY_SET: ReadonlySet<string> = new Set(SEARCH_QUERY_KEYS)

function isSearchQueryKey(key: string): key is SearchQueryKey {
  return ALLOWED_KEY_SET.has(key)
}

function firstQueryString(value: unknown): string {
  if (typeof value === 'string') return value.trim()
  if (Array.isArray(value)) {
    const first = value.find((item): item is string => typeof item === 'string')
    return first ? first.trim() : ''
  }
  return ''
}

export function isValidSearchTime(value: string): boolean {
  return SEARCH_TIME_PATTERN.test(value)
}

/**
 * 検索 API / マッチング用の厳格パーサー。
 * - 未許可キー・非文字列値・不正な open_now / time は valid: false を返す。
 * - 許可キーの空文字・空白のみ・undefined は未指定として無視する。
 */
export function parseSearchQuery(rawQuery: Record<string, unknown> = {}): ParsedSearchQuery {
  const query: NormalizedSearchQuery = {}

  for (const [key, value] of Object.entries(rawQuery)) {
    if (!isSearchQueryKey(key)) return { valid: false, query: {} }
    if (value === undefined) continue
    if (typeof value !== 'string') return { valid: false, query: {} }

    const trimmed = value.trim()
    if (!trimmed) continue

    if (key === 'open_now') {
      if (trimmed !== 'true') return { valid: false, query: {} }
      query.open_now = 'true'
      continue
    }

    if (key === 'time') {
      if (!isValidSearchTime(trimmed)) return { valid: false, query: {} }
      query.time = trimmed
      continue
    }

    query[key] = trimmed
  }

  return { valid: true, query }
}

/**
 * UI / SEO 用の正規化。許可キーのみを取り出し、配列クエリは先頭の文字列を採用する。
 */
export function normalizeSearchQuery(rawQuery: Record<string, unknown> = {}): NormalizedSearchQuery {
  const query: NormalizedSearchQuery = {}

  for (const key of SEARCH_QUERY_KEYS) {
    const value = firstQueryString(rawQuery[key])
    if (!value) continue
    if (key === 'open_now') {
      if (value === 'true') query.open_now = 'true'
      continue
    }
    query[key] = value
  }

  return query
}

export function buildSearchConditions(rawQuery: Record<string, unknown> = {}): SearchCondition[] {
  const normalized = normalizeSearchQuery(rawQuery)
  const conditions: SearchCondition[] = []

  if (normalized.all) {
    conditions.push({ key: 'all', value: normalized.all, label: `キーワード：${normalized.all}` })
  }
  if (normalized.type) {
    conditions.push({ key: 'type', value: normalized.type, label: `系統：${normalized.type}` })
  }
  if (normalized.taste) {
    conditions.push({ key: 'taste', value: normalized.taste, label: `味：${normalized.taste}` })
  }
  if (normalized.time) {
    conditions.push({ key: 'time', value: normalized.time, label: `営業時間：${normalized.time}` })
  }
  if (normalized.open_now === 'true') {
    conditions.push({ key: 'open_now', value: 'true', label: '現在営業中' })
  }

  return conditions
}

export function removeSearchCondition(
  rawQuery: Record<string, unknown>,
  key: SearchQueryKey,
): NormalizedSearchQuery {
  const normalized = normalizeSearchQuery(rawQuery)
  const next: NormalizedSearchQuery = {}
  for (const queryKey of SEARCH_QUERY_KEYS) {
    if (queryKey !== key && normalized[queryKey]) {
      next[queryKey] = normalized[queryKey]
    }
  }
  return next
}

export function setSearchKeyword(
  rawQuery: Record<string, unknown>,
  keyword: string,
): NormalizedSearchQuery {
  const next = normalizeSearchQuery(rawQuery)
  const trimmed = keyword.trim()
  if (trimmed) {
    next.all = trimmed
  } else {
    delete next.all
  }
  return next
}

export function toggleSearchFilter(
  rawQuery: Record<string, unknown>,
  key: 'type' | 'taste',
  value: string,
): NormalizedSearchQuery {
  const normalized = normalizeSearchQuery(rawQuery)
  const trimmed = value.trim()
  if (!trimmed || normalized[key] === trimmed) {
    return removeSearchCondition(normalized, key)
  }
  return { ...normalized, [key]: trimmed }
}

export function hasSearchKeywordToken(allValue: string | undefined, token: string): boolean {
  if (!allValue) return false
  return allValue.trim().split(/\s+/).includes(token)
}

export function toggleSearchKeywordToken(
  rawQuery: Record<string, unknown>,
  token: string,
  exclusiveTokens: readonly string[] = [],
): NormalizedSearchQuery {
  const next = normalizeSearchQuery(rawQuery)
  const existing = next.all ? next.all.split(/\s+/).filter(Boolean) : []
  const isSelected = existing.includes(token)
  const exclusiveSet = new Set(exclusiveTokens)

  const updated = isSelected
    ? existing.filter(item => item !== token)
    : [token, ...existing.filter(item => item !== token && !exclusiveSet.has(item))]

  if (updated.length) {
    next.all = updated.join(' ')
  } else {
    delete next.all
  }
  return next
}

export function setSearchTime(
  rawQuery: Record<string, unknown>,
  time: string,
): NormalizedSearchQuery {
  const next = normalizeSearchQuery(rawQuery)
  const trimmed = time.trim()
  if (trimmed) {
    next.time = trimmed
    delete next.open_now
  } else {
    delete next.time
  }
  return next
}

export function toggleOpenNow(rawQuery: Record<string, unknown>): NormalizedSearchQuery {
  const next = normalizeSearchQuery(rawQuery)
  if (next.open_now === 'true') {
    delete next.open_now
  } else {
    next.open_now = 'true'
    delete next.time
  }
  return next
}

export function areSearchQueriesEqual(
  a: NormalizedSearchQuery,
  b: NormalizedSearchQuery,
): boolean {
  return SEARCH_QUERY_KEYS.every(key => a[key] === b[key])
}
