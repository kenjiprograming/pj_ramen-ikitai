import type { Ramen } from '../types/records'

const GOOGLE_MAPS_SEARCH_BASE_URL = 'https://www.google.com/maps/search/'

function normalizeText(value: string | null | undefined): string {
  if (typeof value !== 'string') return ''
  return value.replace(/\s+/g, ' ').trim()
}

export function buildGoogleMapsUrl(
  target: Partial<Pick<Ramen, 'name' | 'address'>>,
): string | null {
  const name = normalizeText(target.name)
  const address = normalizeText(target.address)
  const parts = address && address !== name ? [name, address] : [name || address]
  const query = parts.filter(Boolean).join(' ')
  if (!query) return null
  return `${GOOGLE_MAPS_SEARCH_BASE_URL}?api=1&query=${encodeURIComponent(query)}`
}
