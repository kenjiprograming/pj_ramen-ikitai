import sanitizeHtml from 'sanitize-html'
import { createArticleSanitizeOptions } from '../../shared/utils/articleSanitize/policy.ts'

const articleSanitizeOptions = createArticleSanitizeOptions()

export function cleanArticle(html: string) {
  return sanitizeHtml(html, articleSanitizeOptions)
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
