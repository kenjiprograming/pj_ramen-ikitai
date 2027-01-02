import {
  buildCanonicalUrl,
  DEFAULT_OG_IMAGE_PATH,
  resolveAbsoluteUrl,
  SITE_NAME,
  truncateText,
} from './format.ts'
import { serializeJsonLd } from './jsonLd.ts'

export const OG_LOCALE = 'ja_JP'
export const DEFAULT_TWITTER_CARD = 'summary_large_image'
export const NOINDEX_ROBOTS = 'noindex, nofollow'
export const SEARCH_ROBOTS = 'noindex, follow'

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
