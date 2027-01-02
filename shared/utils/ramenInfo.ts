const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

export function normalizeHoursNote(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

export function normalizeVerifiedAt(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  const match = ISO_DATE_PATTERN.exec(trimmed)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const parsed = new Date(Date.UTC(year, month - 1, day))
  if (
    parsed.getUTCFullYear() !== year
    || parsed.getUTCMonth() !== month - 1
    || parsed.getUTCDate() !== day
  ) {
    return null
  }
  return trimmed
}

export function formatVerifiedAt(value: unknown): string | null {
  const normalized = normalizeVerifiedAt(value)
  if (!normalized) return null
  return normalized.replaceAll('-', '/')
}
