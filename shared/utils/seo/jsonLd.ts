import type { Article, Ramen } from '../../types/records'
import type { JapanWeekday } from '../japanTime.ts'
import { parseClosedWeekdays } from '../search.ts'
import {
  buildArticleDescription,
  buildCanonicalUrl,
  buildRamenDescription,
  DEFAULT_OG_IMAGE_PATH,
  normalizeHttpUrl,
  RAMEN_FALLBACK_IMAGE_PATH,
  resolveAbsoluteUrl,
  SITE_NAME,
  SITE_PUBLISHER_AUTHOR,
} from './format.ts'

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
