import { ARTICLE_ALLOW_PROTOCOL_RELATIVE, ARTICLE_ALLOWED_SCHEMES } from './policy.ts'

const ALLOWED_SCHEME_SET: ReadonlySet<string> = new Set(ARTICLE_ALLOWED_SCHEMES)

const NAMED_ENTITIES: Readonly<Record<string, string>> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: '\'',
  nbsp: '\u00A0',
  colon: ':',
  tab: '\t',
  newline: '\n',
  sol: '/',
  bsol: '\\',
  copy: '©',
  mdash: '—',
  ndash: '–',
  hellip: '…',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  yen: '¥',
}

function decodeNumericEntity(codePoint: number): string {
  if (!Number.isFinite(codePoint) || codePoint <= 0 || codePoint > 0x10ffff) return '\uFFFD'
  if (codePoint >= 0xd800 && codePoint <= 0xdfff) return '\uFFFD'
  return String.fromCodePoint(codePoint)
}

export function decodeHtmlEntities(text: string): string {
  if (!text.includes('&')) return text
  return text.replace(
    /&(?:#x([0-9a-fA-F]+);?|#([0-9]+);?|([a-zA-Z]+);)/g,
    (match, hex: string | undefined, dec: string | undefined, name: string | undefined) => {
      if (hex !== undefined) return decodeNumericEntity(Number.parseInt(hex, 16))
      if (dec !== undefined) return decodeNumericEntity(Number.parseInt(dec, 10))
      if (name !== undefined) {
        const lower = name.toLowerCase()
        if (Object.hasOwn(NAMED_ENTITIES, lower)) return NAMED_ENTITIES[lower]!
      }
      return match
    },
  )
}

export function escapeHtmlText(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

export function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
}

/**
 * 記事本文の <a href> に許可される URL かどうかを判定する。
 * サーバー側 cleanArticle（sanitize-html）と同じ基準（http/https・相対パス許可、
 * プロトコル相対 URL・javascript:/data:/mailto: 等の未許可スキーム拒否）を用いる。
 */
export function isAllowedArticleHref(rawHref: string): boolean {
  if (typeof rawHref !== 'string') return false
  // 制御文字・空白を除去した文字列でスキームおよびプロトコル相対 URL を検証する
  // eslint-disable-next-line no-control-regex
  const cleaned = rawHref.replace(/[\u0000-\u0020\u007f]+/g, '')
  if (!cleaned) return false
  if (!ARTICLE_ALLOW_PROTOCOL_RELATIVE && /^[/\\]{2}/.test(cleaned)) return false

  const colonIndex = cleaned.indexOf(':')
  if (colonIndex === -1) return true

  const beforeColon = cleaned.slice(0, colonIndex)
  if (/[/\\?#]/.test(beforeColon)) return true

  return ALLOWED_SCHEME_SET.has(beforeColon.toLowerCase())
}
