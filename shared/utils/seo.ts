import type { Article, Ramen } from '../types/records'
import type { JapanWeekday } from './japanTime.ts'
import { parseClosedWeekdays } from './search.ts'

export const SITE_ORIGIN = 'https://www.ramen-ikitai.com'
export const SITE_NAME = 'ラーメンイキタイ in 浜松'
export const SITE_PUBLISHER_AUTHOR = 'ラーメンイキタイ運営者'
export const DEFAULT_OG_IMAGE_PATH = '/image/area.png'
export const RAMEN_FALLBACK_IMAGE_PATH = '/image/noimg.png'
export const DEFAULT_OG_IMAGE_URL = `${SITE_ORIGIN}${DEFAULT_OG_IMAGE_PATH}`
export const RAMEN_FALLBACK_IMAGE_URL = `${SITE_ORIGIN}${RAMEN_FALLBACK_IMAGE_PATH}`
export const OG_LOCALE = 'ja_JP'
export const DEFAULT_TWITTER_CARD = 'summary_large_image'
export const NOINDEX_ROBOTS = 'noindex, nofollow'
export const SEARCH_ROBOTS = 'noindex, follow'

const NAMED_HTML_ENTITIES: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: '\'',
  nbsp: ' ',
  hellip: '…',
  mdash: '—',
  ndash: '–',
  copy: '©',
}

const SCHEMA_WEEKDAYS: ReadonlyArray<readonly [JapanWeekday, string]> = [
  ['月', 'Monday'],
  ['火', 'Tuesday'],
  ['水', 'Wednesday'],
  ['木', 'Thursday'],
  ['金', 'Friday'],
  ['土', 'Saturday'],
  ['日', 'Sunday'],
]

const OPENING_TIME_PATTERN = /^([01]?\d|2[0-3]):([0-5]\d)(?::[0-5]\d)?$/

export interface PageSeoInput {
  title: string
  description: string
  path: string
  type?: 'website' | 'article'
  image?: string | null
  fallbackImagePath?: string
  robots?: string
  jsonLd?: Record<string, unknown> | readonly Record<string, unknown>[]
}

export interface SearchSeoResult {
  title: string
  description: string
  canonicalPath: '/ramen/search'
  robots: typeof SEARCH_ROBOTS
}

export type PageHeadMetaTag
  = | { name: string, content: string }
    | { property: string, content: string }

export type PageHeadLinkTag = {
  key: string
  rel: 'canonical'
  href: string
}

export type PageHeadScriptTag = {
  key: string
  type: 'application/ld+json'
  textContent: string
}

export type PageHeadConfig = {
  title?: string
  link?: PageHeadLinkTag[]
  meta: PageHeadMetaTag[]
  script?: PageHeadScriptTag[]
}

export function buildCanonicalUrl(path: string, origin = SITE_ORIGIN): string {
  const cleanOrigin = origin.trim().replace(/\/+$/, '')
  const rawPathname = (path.split(/[?#]/, 1)[0] || '/').trim()
  const withoutLeadingSlashes = rawPathname.replace(/^\/+/, '')
  const withoutTrailingSlashes = withoutLeadingSlashes.replace(/\/+$/, '')
  const normalizedPath = withoutTrailingSlashes ? `/${withoutTrailingSlashes}` : '/'
  return `${cleanOrigin}${normalizedPath}`
}

export function normalizeHttpUrl(value: string | null | undefined): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  if (!trimmed) return null
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null
    return parsed.toString()
  } catch {
    return null
  }
}

export function resolveAbsoluteUrl(
  urlOrPath: string | null | undefined,
  fallbackPath = DEFAULT_OG_IMAGE_PATH,
): string {
  if (typeof urlOrPath === 'string') {
    const trimmed = urlOrPath.trim()
    if (trimmed) {
      const httpUrl = normalizeHttpUrl(trimmed)
      if (httpUrl) return httpUrl
      if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
        try {
          return new URL(trimmed, SITE_ORIGIN).toString()
        } catch {
          // fall through to fallback
        }
      }
    }
  }
  return buildCanonicalUrl(fallbackPath)
}

export function truncateText(text: string, maxLength = 120): string {
  const normalized = text.replace(/\s+/g, ' ').trim()
  if (!normalized) return ''
  const chars = Array.from(normalized)
  if (chars.length <= maxLength) return normalized
  if (maxLength <= 1) return '…'
  return `${chars.slice(0, maxLength - 1).join('')}…`
}

function decodeHtmlEntities(input: string): string {
  return input.replace(/&(?:#x([0-9a-fA-F]+)|#(\d+)|([a-zA-Z]+));/g, (match, hex, dec, named) => {
    if (hex) {
      const codePoint = Number.parseInt(hex, 16)
      if (Number.isInteger(codePoint) && codePoint >= 0 && codePoint <= 0x10ffff) {
        return String.fromCodePoint(codePoint)
      }
      return match
    }
    if (dec) {
      const codePoint = Number.parseInt(dec, 10)
      if (Number.isInteger(codePoint) && codePoint >= 0 && codePoint <= 0x10ffff) {
        return String.fromCodePoint(codePoint)
      }
      return match
    }
    if (named) {
      return NAMED_HTML_ENTITIES[named.toLowerCase()] ?? match
    }
    return match
  })
}

export function stripHtmlToText(html: string): string {
  if (!html) return ''
  const withoutDangerousBlocks = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/(?:p|div|li|h[1-6]|blockquote|tr|section|article|header|footer)>/gi, ' ')
    .replace(/<[^>]*>/g, '')

  return decodeHtmlEntities(withoutDangerousBlocks).replace(/\s+/g, ' ').trim()
}

export function buildArticleDescription(content: string, title: string, maxLength = 120): string {
  const plain = stripHtmlToText(content)
  if (plain) return truncateText(plain, maxLength)
  const cleanTitle = title.replace(/\s+/g, ' ').trim()
  return truncateText(
    cleanTitle ? `浜松市のラーメンコラム「${cleanTitle}」の記事です。` : '浜松市のラーメンコラム記事です。',
    maxLength,
  )
}

export function buildRamenDescription(
  ramen: Pick<Ramen, 'name' | 'type' | 'taste' | 'address'>,
  maxLength = 160,
): string {
  const name = ramen.name.replace(/\s+/g, ' ').trim()
  const traits = [ramen.type, ramen.taste]
    .map(value => value.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('・')
  const address = ramen.address.replace(/\s+/g, ' ').trim()

  const head = traits ? `浜松市のラーメン店「${name}」（${traits}）。` : `浜松市のラーメン店「${name}」。`
  const addressSentence = address ? `住所：${address}。` : ''
  return truncateText(`${head}${addressSentence}営業時間や定休日などの店舗情報を掲載しています。`, maxLength)
}

function firstQueryValue(value: unknown): string {
  if (typeof value === 'string') return value.trim()
  if (Array.isArray(value)) {
    const first = value.find((item): item is string => typeof item === 'string')
    return first ? first.trim() : ''
  }
  return ''
}

export function buildSearchSeo(query: Record<string, unknown> = {}): SearchSeoResult {
  const all = firstQueryValue(query.all)
  const openNow = firstQueryValue(query.open_now)
  const time = firstQueryValue(query.time)
  const type = firstQueryValue(query.type)
  const taste = firstQueryValue(query.taste)

  let condition: string
  if (all) {
    condition = `「${truncateText(all, 30)}」`
  } else if (openNow === 'true') {
    condition = '現在営業中'
  } else if (time) {
    condition = `営業時間：${truncateText(time, 20)}`
  } else {
    const parts: string[] = []
    if (type) parts.push(`系統：${truncateText(type, 30)}`)
    if (taste) parts.push(`味：${truncateText(taste, 20)}`)
    condition = parts.join('・')
  }

  if (condition) {
    return {
      title: `${condition}の検索結果 | ラーメンイキタイ`,
      description: truncateText(`浜松市のラーメン店から${condition}に一致する店舗の検索結果一覧です。`, 160),
      canonicalPath: '/ramen/search',
      robots: SEARCH_ROBOTS,
    }
  }

  return {
    title: '検索 | ラーメンイキタイ',
    description: '浜松市のラーメン店をエリア・系統・味・営業時間・現在営業中などの条件で検索できます。',
    canonicalPath: '/ramen/search',
    robots: SEARCH_ROBOTS,
  }
}

function normalizeOpeningTime(value: string | null | undefined): string | null {
  if (typeof value !== 'string') return null
  const match = OPENING_TIME_PATTERN.exec(value.trim())
  if (!match) return null
  return `${match[1]!.padStart(2, '0')}:${match[2]!}`
}

function buildOpeningHoursSpecification(
  ramen: Pick<Ramen, 'time_open' | 'time_close' | 'time_open_2' | 'time_close_2' | 'day_close'>,
): Record<string, unknown>[] {
  const closedDays = parseClosedWeekdays(ramen.day_close)
  const openDays = SCHEMA_WEEKDAYS
    .filter(([jp]) => !closedDays.has(jp))
    .map(([, schemaDay]) => schemaDay)
  if (!openDays.length) return []

  const slots: Array<readonly [string | null | undefined, string | null | undefined]> = [
    [ramen.time_open, ramen.time_close],
    [ramen.time_open_2, ramen.time_close_2],
  ]

  const specs: Record<string, unknown>[] = []
  for (const [rawOpen, rawClose] of slots) {
    const opens = normalizeOpeningTime(rawOpen)
    const closes = normalizeOpeningTime(rawClose)
    if (!opens || !closes) continue
    specs.push({
      '@type': 'OpeningHoursSpecification',
      'dayOfWeek': openDays,
      opens,
      closes,
    })
  }
  return specs
}

export function buildRestaurantJsonLd(
  ramen: Ramen,
  options: { imageUrl?: string | null } = {},
): Record<string, unknown> {
  const url = buildCanonicalUrl(`/detail/ramen-${ramen.id}.html`)
  const image = resolveAbsoluteUrl(options.imageUrl, RAMEN_FALLBACK_IMAGE_PATH)
  const streetAddress = ramen.address.replace(/\s+/g, ' ').trim()
  const servesCuisine = [...new Set(
    ['ラーメン', ramen.type, ramen.taste]
      .map(value => value.replace(/\s+/g, ' ').trim())
      .filter(Boolean),
  )]

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    'name': ramen.name,
    url,
    image,
    'description': buildRamenDescription(ramen),
    servesCuisine,
    'address': {
      '@type': 'PostalAddress',
      ...(streetAddress ? { streetAddress } : {}),
      'addressLocality': '浜松市',
      'addressRegion': '静岡県',
      'addressCountry': 'JP',
    },
  }

  const sameAs = normalizeHttpUrl(ramen.url)
  if (sameAs) {
    jsonLd.sameAs = sameAs
  }

  const openingHoursSpecification = buildOpeningHoursSpecification(ramen)
  if (openingHoursSpecification.length) {
    jsonLd.openingHoursSpecification = openingHoursSpecification
  }

  return jsonLd
}

export function buildArticleJsonLd(
  article: Pick<Article, 'id' | 'title' | 'content' | 'updated_at'>,
  options: { imageUrl?: string | null } = {},
): Record<string, unknown> {
  const url = buildCanonicalUrl(`/article/ramen-${article.id}.html`)
  const image = resolveAbsoluteUrl(options.imageUrl, DEFAULT_OG_IMAGE_PATH)
  const homeUrl = buildCanonicalUrl('/ramen')
  const updatedAt = new Date(article.updated_at)
  const dateModified = Number.isNaN(updatedAt.getTime()) ? undefined : updatedAt.toISOString()

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    'headline': article.title,
    'description': buildArticleDescription(article.content, article.title),
    url,
    'mainEntityOfPage': {
      '@type': 'WebPage',
      '@id': url,
    },
    image,
    ...(dateModified ? { dateModified } : {}),
    'inLanguage': 'ja',
    'author': {
      '@type': 'Organization',
      'name': SITE_PUBLISHER_AUTHOR,
      'url': homeUrl,
    },
    'publisher': {
      '@type': 'Organization',
      'name': SITE_NAME,
      'url': homeUrl,
    },
  }
}

export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}

export function buildPageHead(input: PageSeoInput): PageHeadConfig {
  const canonicalUrl = buildCanonicalUrl(input.path)
  const description = input.description.replace(/\s+/g, ' ').trim()
  const ogImage = resolveAbsoluteUrl(input.image, input.fallbackImagePath ?? DEFAULT_OG_IMAGE_PATH)
  const ogType = input.type ?? 'website'

  const meta: PageHeadMetaTag[] = [
    { name: 'description', content: description },
    ...(input.robots ? [{ name: 'robots', content: input.robots }] : []),
    { property: 'og:site_name', content: SITE_NAME },
    { property: 'og:locale', content: OG_LOCALE },
    { property: 'og:type', content: ogType },
    { property: 'og:title', content: input.title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: canonicalUrl },
    { property: 'og:image', content: ogImage },
    { name: 'twitter:card', content: DEFAULT_TWITTER_CARD },
    { name: 'twitter:title', content: input.title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: ogImage },
  ]

  const jsonLdItems = input.jsonLd
    ? (Array.isArray(input.jsonLd) ? input.jsonLd : [input.jsonLd])
    : []

  const script: PageHeadScriptTag[] = jsonLdItems.map((item, index) => ({
    key: `jsonld-${index}`,
    type: 'application/ld+json',
    textContent: serializeJsonLd(item),
  }))

  return {
    title: input.title,
    link: [{ key: 'canonical', rel: 'canonical', href: canonicalUrl }],
    meta,
    ...(script.length ? { script } : {}),
  }
}

export function buildNoIndexHead(title?: string): PageHeadConfig {
  return {
    ...(title ? { title } : {}),
    meta: [{ name: 'robots', content: NOINDEX_ROBOTS }],
  }
}
