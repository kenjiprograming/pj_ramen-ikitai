export const ARTICLE_ALLOWED_TAGS = [
  'p', 'br', 'h2', 'h3', 'strong', 'em', 'b', 'i', 'ul', 'ol', 'li', 'a', 'blockquote',
] as const

export type ArticleAllowedTag = (typeof ARTICLE_ALLOWED_TAGS)[number]

export const ARTICLE_ALLOWED_ATTRIBUTES: Readonly<Record<string, readonly string[]>> = {
  a: ['href'],
}

export const ARTICLE_ALLOWED_SCHEMES = ['http', 'https'] as const

export const ARTICLE_ALLOW_PROTOCOL_RELATIVE = false

export const ARTICLE_NON_TEXT_TAGS = [
  'script', 'style', 'textarea', 'option', 'xmp',
] as const

export interface ArticleAllowedTagGuide {
  tag: ArticleAllowedTag
  label: string
  description: string
}

export const ARTICLE_ALLOWED_TAG_GUIDES: readonly ArticleAllowedTagGuide[] = [
  { tag: 'p', label: '段落', description: '段落を囲みます' },
  { tag: 'br', label: '改行', description: '文中で改行します' },
  { tag: 'h2', label: '見出し', description: '大見出しを作成します' },
  { tag: 'h3', label: '小見出し', description: '小見出しを作成します' },
  { tag: 'strong', label: '強調', description: '重要な語句を強調します' },
  { tag: 'em', label: '斜体強調', description: '語句を斜体で強調します' },
  { tag: 'b', label: '太字', description: '文字を太字にします' },
  { tag: 'i', label: '斜体', description: '文字を斜体にします' },
  { tag: 'ul', label: '箇条書き', description: '順序なしリストを作成します' },
  { tag: 'ol', label: '番号リスト', description: '番号付きリストを作成します' },
  { tag: 'li', label: '項目', description: 'リストの各項目を囲みます' },
  { tag: 'a', label: 'リンク', description: 'href 属性（http/https・相対パス）のみ許可されます' },
  { tag: 'blockquote', label: '引用', description: '引用文を囲みます' },
]

export function createArticleSanitizeOptions() {
  const allowedAttributes: Record<string, string[]> = {}
  for (const [tag, attrs] of Object.entries(ARTICLE_ALLOWED_ATTRIBUTES)) {
    allowedAttributes[tag] = [...attrs]
  }
  return {
    allowedTags: [...ARTICLE_ALLOWED_TAGS],
    allowedAttributes,
    allowedSchemes: [...ARTICLE_ALLOWED_SCHEMES],
    allowProtocolRelative: ARTICLE_ALLOW_PROTOCOL_RELATIVE,
    nonTextTags: [...ARTICLE_NON_TEXT_TAGS],
  }
}
