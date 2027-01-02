import { CANONICAL_ORIGIN } from './crawl.ts'

export const SITEMAP_STATIC_PATHS = [
  '/ramen',
  '/article/ramen-list.html',
  '/site-policy',
  '/privacy-policy',
] as const

export const SITEMAP_PAGE_SIZE = 1000

export interface SitemapUrlEntry {
  loc: string
  lastmod?: string
}

export interface SitemapRecord {
  id: number
  updated_at?: string | null
}

export interface SitemapArticleRecord extends SitemapRecord {
  published?: boolean | null
}

export interface SitemapBuildInput {
  ramens?: readonly SitemapRecord[]
  articles?: readonly SitemapArticleRecord[]
  origin?: string
}

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll('\'', '&apos;')
}

export function formatLastmod(value: string | Date | null | undefined): string | undefined {
  if (!value) return undefined
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (!trimmed) return undefined
    if (DATE_ONLY_PATTERN.test(trimmed)) {
      const date = new Date(`${trimmed}T00:00:00Z`)
      return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === trimmed
        ? trimmed
        : undefined
    }
    const parsed = new Date(trimmed)
    if (Number.isNaN(parsed.getTime())) return undefined
    return parsed.toISOString().replace(/\.\d{3}Z$/, 'Z')
  }
  if (Number.isNaN(value.getTime())) return undefined
  return value.toISOString().replace(/\.\d{3}Z$/, 'Z')
}

function isValidRecordId(id: number): boolean {
  return Number.isSafeInteger(id) && id > 0
}

export function buildSitemapEntries(input: SitemapBuildInput = {}): SitemapUrlEntry[] {
  const origin = (input.origin ?? CANONICAL_ORIGIN).replace(/\/+$/, '')
  const entries: SitemapUrlEntry[] = []
  const seen = new Set<string>()

  const pushEntry = (loc: string, updatedAt?: string | null) => {
    if (seen.has(loc)) return
    seen.add(loc)
    const lastmod = formatLastmod(updatedAt)
    entries.push(lastmod ? { loc, lastmod } : { loc })
  }

  for (const path of SITEMAP_STATIC_PATHS) {
    pushEntry(`${origin}${path}`)
  }

  const ramens = [...(input.ramens ?? [])]
    .filter(row => isValidRecordId(row.id))
    .sort((a, b) => a.id - b.id)

  for (const ramen of ramens) {
    pushEntry(`${origin}/detail/ramen-${ramen.id}.html`, ramen.updated_at)
  }

  const articles = [...(input.articles ?? [])]
    .filter(row => row.published !== false && row.published !== null && isValidRecordId(row.id))
    .sort((a, b) => a.id - b.id)

  for (const article of articles) {
    pushEntry(`${origin}/article/ramen-${article.id}.html`, article.updated_at)
  }

  return entries
}

export function renderSitemapXml(entries: readonly SitemapUrlEntry[]): string {
  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ]

  for (const entry of entries) {
    lines.push('  <url>')
    lines.push(`    <loc>${escapeXml(entry.loc)}</loc>`)
    if (entry.lastmod) {
      lines.push(`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`)
    }
    lines.push('  </url>')
  }

  lines.push('</urlset>')
  lines.push('')
  return lines.join('\n')
}

export function buildSitemapXml(input: SitemapBuildInput = {}): string {
  return renderSitemapXml(buildSitemapEntries(input))
}

export async function collectKeysetPages<T extends { id: number }>(
  fetchPage: (lastId: number, pageSize: number) => Promise<readonly T[]>,
  pageSize = SITEMAP_PAGE_SIZE,
): Promise<T[]> {
  if (!Number.isSafeInteger(pageSize) || pageSize <= 0) {
    throw new Error('pageSize must be a positive integer')
  }
  const results: T[] = []
  let lastId = 0
  while (true) {
    const page = await fetchPage(lastId, pageSize)
    results.push(...page)
    const lastRow = page[page.length - 1]
    if (!lastRow || page.length < pageSize || lastRow.id <= lastId) {
      return results
    }
    lastId = lastRow.id
  }
}
