import { decodeHtmlEntities, escapeHtmlAttr, escapeHtmlText, isAllowedArticleHref } from './html.ts'
import { ARTICLE_ALLOWED_ATTRIBUTES, ARTICLE_ALLOWED_TAGS } from './policy.ts'

const ALLOWED_TAG_SET: ReadonlySet<string> = new Set(ARTICLE_ALLOWED_TAGS)
const VOID_TAGS: ReadonlySet<string> = new Set(['br'])
const RAW_TEXT_DISCARD_TAGS: ReadonlySet<string> = new Set(['script', 'style', 'textarea', 'xmp'])
const BLOCK_CLOSES_P_TAGS: ReadonlySet<string> = new Set(['p', 'h2', 'h3', 'ul', 'ol', 'blockquote'])

function isAsciiAlpha(code: number): boolean {
  return (code >= 65 && code <= 90) || (code >= 97 && code <= 122)
}

function isTagNameChar(code: number): boolean {
  return isAsciiAlpha(code) || (code >= 48 && code <= 57) || code === 45 || code === 58
}

function isWhitespace(code: number): boolean {
  return code === 32 || code === 9 || code === 10 || code === 12 || code === 13
}

function findRawTextCloseEnd(source: string, fromIndex: number, tagName: string): number {
  const lower = source.toLowerCase()
  const closePrefix = `</${tagName}`
  let searchFrom = fromIndex

  while (searchFrom < source.length) {
    const pos = lower.indexOf(closePrefix, searchFrom)
    if (pos === -1) return source.length
    const afterName = pos + closePrefix.length
    const nextCode = afterName < source.length ? source.charCodeAt(afterName) : -1
    if (nextCode === -1 || nextCode === 62 || nextCode === 47 || isWhitespace(nextCode)) {
      const closeGt = source.indexOf('>', afterName)
      return closeGt === -1 ? source.length : closeGt + 1
    }
    searchFrom = afterName
  }
  return source.length
}

function parseOpenTag(source: string, startIndex: number): {
  tagName: string
  attributes: Map<string, string>
  endIndex: number
} | null {
  let cursor = startIndex + 1
  const length = source.length
  if (cursor >= length || !isAsciiAlpha(source.charCodeAt(cursor))) return null

  const nameStart = cursor
  cursor += 1
  while (cursor < length && isTagNameChar(source.charCodeAt(cursor))) {
    cursor += 1
  }
  const tagName = source.slice(nameStart, cursor).toLowerCase()
  const attributes = new Map<string, string>()

  while (cursor < length) {
    while (cursor < length && (isWhitespace(source.charCodeAt(cursor)) || source.charCodeAt(cursor) === 47)) {
      cursor += 1
    }
    if (cursor >= length) return null
    if (source.charCodeAt(cursor) === 62) {
      return { tagName, attributes, endIndex: cursor + 1 }
    }

    const attrStart = cursor
    while (cursor < length) {
      const code = source.charCodeAt(cursor)
      if (isWhitespace(code) || code === 61 || code === 62 || code === 47) break
      cursor += 1
    }
    const attrName = source.slice(attrStart, cursor).toLowerCase()

    while (cursor < length && isWhitespace(source.charCodeAt(cursor))) {
      cursor += 1
    }

    let attrValue = ''
    if (cursor < length && source.charCodeAt(cursor) === 61) {
      cursor += 1
      while (cursor < length && isWhitespace(source.charCodeAt(cursor))) {
        cursor += 1
      }
      if (cursor < length) {
        const quote = source.charCodeAt(cursor)
        if (quote === 34 || quote === 39) {
          cursor += 1
          const valueStart = cursor
          const closeQuote = source.indexOf(String.fromCharCode(quote), cursor)
          if (closeQuote === -1) return null
          attrValue = source.slice(valueStart, closeQuote)
          cursor = closeQuote + 1
        } else {
          const valueStart = cursor
          while (cursor < length) {
            const code = source.charCodeAt(cursor)
            if (isWhitespace(code) || code === 62) break
            cursor += 1
          }
          attrValue = source.slice(valueStart, cursor)
        }
      }
    }

    if (attrName && !attributes.has(attrName)) {
      attributes.set(attrName, attrValue)
    }
  }

  return null
}

function closeOpenTagsTo(openTags: string[], targetIndex: number): string {
  let closed = ''
  while (openTags.length > targetIndex) {
    closed += `</${openTags.pop()}>`
  }
  return closed
}

function autoCloseBeforeOpen(openTags: string[], nextTag: string): string {
  if (BLOCK_CLOSES_P_TAGS.has(nextTag)) {
    const pIndex = openTags.lastIndexOf('p')
    if (pIndex !== -1) return closeOpenTagsTo(openTags, pIndex)
  }
  if (nextTag === 'li') {
    for (let i = openTags.length - 1; i >= 0; i -= 1) {
      const tag = openTags[i]
      if (tag === 'ul' || tag === 'ol') break
      if (tag === 'li') return closeOpenTagsTo(openTags, i)
    }
  }
  if (nextTag === 'a') {
    const aIndex = openTags.lastIndexOf('a')
    if (aIndex !== -1) return closeOpenTagsTo(openTags, aIndex)
  }
  return ''
}

/**
 * 共通の許可リストを用いて記事本文 HTML を安全にサニタイズする軽量・依存なしの純粋関数。
 * 管理画面のクライアント側プレビューで使用し、サーバー側 cleanArticle() と同等の基準を適用する。
 */
export function sanitizeArticleHtml(html: string): string {
  if (typeof html !== 'string' || !html) return ''

  // GHSA-2rjc-9xvg-45j7 相当: <![CDATA[ を通常の bogus comment 同様に最初の > までとして扱う
  const source = html.replaceAll('<![CDATA[', '<!&#91;CDATA[')
  const length = source.length
  const openTags: string[] = []
  let output = ''
  let index = 0
  let discardDepth = 0

  while (index < length) {
    const lt = source.indexOf('<', index)
    if (lt === -1) {
      if (discardDepth === 0) {
        output += escapeHtmlText(decodeHtmlEntities(source.slice(index)))
      }
      break
    }

    if (lt > index && discardDepth === 0) {
      output += escapeHtmlText(decodeHtmlEntities(source.slice(index, lt)))
    }
    index = lt

    if (index + 1 >= length) {
      if (discardDepth === 0) output += '&lt;'
      break
    }

    const nextCode = source.charCodeAt(index + 1)

    if (nextCode === 33) {
      if (source.startsWith('<!--', index)) {
        const endComment = source.indexOf('-->', index + 4)
        const endBangComment = source.indexOf('--!>', index + 4)
        let closeAt = -1
        let closeLen = 0
        if (endComment !== -1 && (endBangComment === -1 || endComment < endBangComment)) {
          closeAt = endComment
          closeLen = 3
        } else if (endBangComment !== -1) {
          closeAt = endBangComment
          closeLen = 4
        }
        index = closeAt === -1 ? length : closeAt + closeLen
      } else {
        const gt = source.indexOf('>', index + 2)
        index = gt === -1 ? length : gt + 1
      }
      continue
    }

    if (nextCode === 63) {
      const gt = source.indexOf('>', index + 2)
      index = gt === -1 ? length : gt + 1
      continue
    }

    if (nextCode === 47) {
      const gt = source.indexOf('>', index + 2)
      if (gt === -1) {
        if (discardDepth === 0) output += escapeHtmlText(decodeHtmlEntities(source.slice(index)))
        break
      }
      const rawClose = source.slice(index + 2, gt).trim()
      const nameMatch = /^([a-zA-Z][a-zA-Z0-9:-]*)/.exec(rawClose)
      index = gt + 1
      if (!nameMatch) continue

      const tag = nameMatch[1]!.toLowerCase()
      if (tag === 'option' && discardDepth > 0) {
        discardDepth -= 1
        continue
      }
      if (discardDepth > 0) continue

      if (ALLOWED_TAG_SET.has(tag) && !VOID_TAGS.has(tag)) {
        const pos = openTags.lastIndexOf(tag)
        if (pos !== -1) {
          output += closeOpenTagsTo(openTags, pos)
        }
      }
      continue
    }

    if (isAsciiAlpha(nextCode)) {
      const parsed = parseOpenTag(source, index)
      if (!parsed) {
        if (discardDepth === 0) output += '&lt;'
        index += 1
        continue
      }

      index = parsed.endIndex
      const { tagName, attributes } = parsed

      if (RAW_TEXT_DISCARD_TAGS.has(tagName)) {
        index = findRawTextCloseEnd(source, index, tagName)
        continue
      }

      if (tagName === 'option') {
        discardDepth += 1
        continue
      }

      if (discardDepth > 0 || !ALLOWED_TAG_SET.has(tagName)) {
        continue
      }

      if (VOID_TAGS.has(tagName)) {
        output += `<${tagName} />`
        continue
      }

      output += autoCloseBeforeOpen(openTags, tagName)

      const allowedAttrs = ARTICLE_ALLOWED_ATTRIBUTES[tagName]
      let attrOutput = ''
      if (allowedAttrs) {
        for (const attrName of allowedAttrs) {
          const rawValue = attributes.get(attrName)
          if (rawValue === undefined) continue
          const decodedValue = decodeHtmlEntities(rawValue)
          if (attrName === 'href' && !isAllowedArticleHref(decodedValue)) continue
          attrOutput += ` ${attrName}="${escapeHtmlAttr(decodedValue)}"`
        }
      }

      output += `<${tagName}${attrOutput}>`
      openTags.push(tagName)
      continue
    }

    if (discardDepth === 0) output += '&lt;'
    index += 1
  }

  output += closeOpenTagsTo(openTags, 0)
  return output
}
