const APEX_HOST = 'ramen-ikitai.com'
const CANONICAL_ORIGIN = 'https://www.ramen-ikitai.com'

export function canonicalRedirectUrl(host: string | undefined, pathAndQuery: string): string | null {
  if (!host) return null
  const normalizedHost = host.trim().toLowerCase().replace(/:\d+$/, '')
  if (normalizedHost !== APEX_HOST) return null
  const normalizedPath = `/${pathAndQuery.replace(/^\/+/, '')}`
  return `${CANONICAL_ORIGIN}${normalizedPath}`
}
