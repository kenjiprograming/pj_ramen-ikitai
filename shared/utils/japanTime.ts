const timeZone = 'Asia/Tokyo'
const dateFormat = new Intl.DateTimeFormat('sv-SE', {
  timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
})
const timeFormat = new Intl.DateTimeFormat('ja-JP', {
  timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})

export const japanWeekdays = ['日', '月', '火', '水', '木', '金', '土'] as const
export type JapanWeekday = (typeof japanWeekdays)[number]
export const overnightCutoffMinutes = 5 * 60

export function japanDate(now = new Date()) {
  return dateFormat.format(now)
}

export function japanTime(now = new Date()) {
  return timeFormat.format(now)
}

export function japanWeekday(now = new Date()): JapanWeekday {
  return japanWeekdays[new Date(japanDate(now)).getUTCDay()]!
}

export function japanBusinessWeekday(now = new Date()): JapanWeekday {
  const [hour, minute] = japanTime(now).split(':').map(Number)
  const dayIndex = new Date(japanDate(now)).getUTCDay()
  const isOvernight = hour! * 60 + minute! <= overnightCutoffMinutes
  return japanWeekdays[isOvernight ? (dayIndex + 6) % 7 : dayIndex]!
}

export function recentCutoff(now = new Date()) {
  const cutoff = new Date(japanDate(now))
  cutoff.setUTCFullYear(cutoff.getUTCFullYear() - 1)
  return cutoff.toISOString().slice(0, 10)
}
