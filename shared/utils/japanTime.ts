const timeZone = 'Asia/Tokyo'
const dateFormat = new Intl.DateTimeFormat('sv-SE', {
  timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
})
const timeFormat = new Intl.DateTimeFormat('ja-JP', {
  timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
})

export function japanDate(now = new Date()) {
  return dateFormat.format(now)
}

export function japanTime(now = new Date()) {
  return timeFormat.format(now)
}

export function recentCutoff(now = new Date()) {
  const cutoff = new Date(japanDate(now))
  cutoff.setUTCFullYear(cutoff.getUTCFullYear() - 1)
  return cutoff.toISOString().slice(0, 10)
}
