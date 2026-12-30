import type { Ramen } from '../types/records'

export function japanDate(now = new Date()) {
  return new Date(now.getTime() + 9 * 3600_000).toISOString()
}

export function recentCutoff(now = new Date()) {
  const today = new Date(japanDate(now))
  today.setUTCFullYear(today.getUTCFullYear() - 1)
  return today.toISOString().slice(0, 10)
}

function minutes(time: string) {
  const [hour, minute] = time.split(':').map(Number)
  const value = hour! * 60 + minute!
  return value <= 300 ? value + 1440 : value
}

export function matches(ramen: Ramen, query: Record<string, unknown>) {
  if (typeof query.all === 'string') {
    const fields = [ramen.name, ramen.address, ramen.type, ramen.taste]
    return query.all.trim().split(/\s+/).every(term =>
      fields.some(field => field.includes(term === 'こってり' ? '濃厚' : term)),
    )
  }
  if (typeof query.time === 'string') {
    if (!/^(?:[01]?\d|2[0-3]):[0-5]\d$/.test(query.time)) return false
    const time = minutes(query.time)
    const within = (open: string | null, close: string | null) =>
      !!open && !!close && minutes(open) <= time && time <= minutes(close)
    return within(ramen.time_open, ramen.time_close) || within(ramen.time_open_2, ramen.time_close_2)
  }
  return Object.entries(query).every(([key, value]) =>
    (key === 'type' || key === 'taste') && typeof value === 'string' && ramen[key].includes(value),
  )
}
