import sanitizeHtml from 'sanitize-html'

export function cleanArticle(html: string) {
  return sanitizeHtml(html, {
    allowedTags: ['p', 'br', 'h2', 'h3', 'strong', 'em', 'b', 'i', 'ul', 'ol', 'li', 'a', 'blockquote'],
    allowedAttributes: { a: ['href'] },
    allowedSchemes: ['http', 'https'],
    allowProtocolRelative: false,
  })
}

const excerptOptions = {
  allowedTags: [],
  allowedAttributes: {},
  escapeHtml: (text: string) => text,
}

export function articleExcerpt(html: string) {
  const characters = Array.from(sanitizeHtml(html, excerptOptions))
  return characters.length > 50 ? characters.slice(0, 50).join('') + '…' : characters.join('')
}
