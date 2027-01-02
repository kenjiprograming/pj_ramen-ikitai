import { isPreviewMode } from './preview.ts'

export const CANONICAL_HOST = 'www.ramen-ikitai.com'
export const APEX_HOST = 'ramen-ikitai.com'
export const CANONICAL_ORIGIN = `https://${CANONICAL_HOST}`
export const NOINDEX_ROBOTS_TAG = 'noindex, nofollow'
export const DISALLOWED_CRAWL_PATHS = ['/admin', '/login'] as const

export interface CrawlHostInput {
  host?: string
  previewMode?: unknown
}

export interface RobotsTagInput extends CrawlHostInput {
  path?: string
}

export function normalizeHost(host: string | undefined): string {
  if (!host) return ''
  const trimmed = host.trim().toLowerCase()
  if (!trimmed) return ''
  if (trimmed.startsWith('[')) {
    const endBracket = trimmed.indexOf(']')
    return endBracket >= 0 ? trimmed.slice(0, endBracket + 1) : trimmed
  }
  return trimmed.replace(/:\d+$/, '')
}

export function isProductionIndexableHost(input: CrawlHostInput): boolean {
  if (isPreviewMode(input.previewMode)) return false
  return normalizeHost(input.host) === CANONICAL_HOST
}

export function isDisallowedCrawlPath(path: string | undefined): boolean {
  if (!path) return false
  const rawPathname = (path.split(/[?#]/, 1)[0] || '/').toLowerCase()
  const pathname = `/${rawPathname.replace(/^\/+/, '')}`
  return DISALLOWED_CRAWL_PATHS.some(
    prefix => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )
}

export function buildRobotsTxt(input: CrawlHostInput): string {
  if (isProductionIndexableHost(input)) {
    return [
      'User-agent: *',
      'Allow: /',
      ...DISALLOWED_CRAWL_PATHS.map(prefix => `Disallow: ${prefix}`),
      '',
      `Sitemap: ${CANONICAL_ORIGIN}/sitemap.xml`,
      '',
    ].join('\n')
  }
  return ['User-agent: *', 'Disallow: /', ''].join('\n')
}

export function resolveRobotsTagHeader(input: RobotsTagInput): string | null {
  if (isPreviewMode(input.previewMode)) return NOINDEX_ROBOTS_TAG
  const normalizedHost = normalizeHost(input.host)
  if (normalizedHost === CANONICAL_HOST) {
    return isDisallowedCrawlPath(input.path) ? NOINDEX_ROBOTS_TAG : null
  }
  if (normalizedHost === APEX_HOST) {
    return null
  }
  return NOINDEX_ROBOTS_TAG
}
