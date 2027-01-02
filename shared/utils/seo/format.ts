import type { Ramen } from '../../types/records'

export const SITE_ORIGIN = 'https://www.ramen-ikitai.com'
export const SITE_NAME = 'ラーメンイキタイ in 浜松'
export const SITE_PUBLISHER_AUTHOR = 'ラーメンイキタイ運営者'
export const DEFAULT_OG_IMAGE_PATH = '/image/area.png'
export const RAMEN_FALLBACK_IMAGE_PATH = '/image/noimg.png'
export const DEFAULT_OG_IMAGE_URL = `${SITE_ORIGIN}${DEFAULT_OG_IMAGE_PATH}`
export const RAMEN_FALLBACK_IMAGE_URL = `${SITE_ORIGIN}${RAMEN_FALLBACK_IMAGE_PATH}`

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
