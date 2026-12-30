import sanitizeHtml from 'sanitize-html'

export function cleanArticle(html: string) {
  return sanitizeHtml(html, {
    allowedTags: ['p', 'br', 'h2', 'h3', 'strong', 'em', 'b', 'i', 'ul', 'ol', 'li', 'a', 'blockquote'],
    allowedAttributes: { a: ['href'] },
    allowedSchemes: ['http', 'https'],
    allowProtocolRelative: false,
  })
}

export function articleExcerpt(html: string) {
  const text = sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} })
  return text.length > 50 ? text.slice(0, 50) + '…' : text
}
