import type { Ramen } from '../types/records'
import type { JapanWeekday } from './japanTime.ts'
import { japanBusinessWeekday, japanTime, overnightCutoffMinutes } from './japanTime.ts'
import { isValidSearchTime, parseSearchQuery } from './searchQuery.ts'

const minutesPerDay = 24 * 60
const weekdayTokenPattern = /^([日月火水木金土]+)(?:曜日?)?$/

function minutes(time: string) {
  const [hour, minute] = time.split(':').map(Number)
  const value = hour! * 60 + minute!
  return value <= overnightCutoffMinutes ? value + minutesPerDay : value
}

function isWithinBusinessHours(ramen: Ramen, rawTime: string) {
  if (!isValidSearchTime(rawTime)) return false
  const time = minutes(rawTime)
  const within = (open: string | null, close: string | null) =>
    !!open && !!close && minutes(open) <= time && time <= minutes(close)
  return within(ramen.time_open, ramen.time_close) || within(ramen.time_open_2, ramen.time_close_2)
}

export function parseClosedWeekdays(dayClose: readonly string[] | null | undefined): Set<JapanWeekday> {
  const closed = new Set<JapanWeekday>()
  if (!Array.isArray(dayClose)) return closed
  for (const entry of dayClose) {
    if (typeof entry !== 'string') continue
    const normalized = entry.trim().replace(/^毎週\s*/, '').replace(/\s*定休日?$/, '')
    if (!normalized) continue
    const tokens = normalized.split(/[・、,，/／\s]+/).filter(Boolean)
    if (!tokens.length) continue
    const parsed: JapanWeekday[] = []
    let valid = true
    for (const token of tokens) {
      const match = weekdayTokenPattern.exec(token)
      if (!match) {
        valid = false
        break
      }
      for (const char of match[1]!) {
        parsed.push(char as JapanWeekday)
      }
    }
    if (valid) {
      for (const day of parsed) closed.add(day)
    }
  }
  return closed
}

export function isClosedOnWeekday(ramen: Pick<Ramen, 'day_close'>, weekday: JapanWeekday) {
  return parseClosedWeekdays(ramen.day_close).has(weekday)
}

export function isOpenNow(ramen: Ramen, now = new Date()) {
  if (isClosedOnWeekday(ramen, japanBusinessWeekday(now))) return false
  return isWithinBusinessHours(ramen, japanTime(now))
}

export function matches(ramen: Ramen, query: Record<string, unknown>, now = new Date()) {
  const parsed = parseSearchQuery(query)
  if (!parsed.valid) return false

  const { all, type, taste, time, open_now: openNow } = parsed.query

  if (all) {
    const fields = [ramen.name, ramen.address, ramen.type, ramen.taste]
    const allMatched = all.split(/\s+/).every(term =>
      fields.some(field => field.includes(term === 'こってり' ? '濃厚' : term)),
    )
    if (!allMatched) return false
  }

  if (type && !ramen.type.includes(type)) return false
  if (taste && !ramen.taste.includes(taste)) return false
  if (time && !isWithinBusinessHours(ramen, time)) return false
  if (openNow === 'true' && !isOpenNow(ramen, now)) return false

  return true
}
