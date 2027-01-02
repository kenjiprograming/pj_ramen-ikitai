import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isClosedOnWeekday, isOpenNow, matches, parseClosedWeekdays } from '../shared/utils/search.ts'
import {
  japanBusinessWeekday,
  japanDate,
  japanTime,
  japanWeekday,
  recentCutoff,
} from '../shared/utils/japanTime.ts'

const ramen = {
  name: '浜松麺屋', address: '浜松市中央区', type: '濃厚太麺', taste: '味噌',
  time_open: '11:00:00', time_close: '14:00:00', time_open_2: '18:00:00', time_close_2: '02:00:00',
  day_close: [],
}

function jst(isoLocal) {
  return new Date(`${isoLocal}+09:00`)
}

test('複数語は項目を横断して AND 検索し、こってりを濃厚に変換する', () => {
  assert.ok(matches(ramen, { all: '中央区　こってり 味噌' }))
  assert.ok(!matches(ramen, { all: '中央区 塩' }))
  assert.ok(matches(ramen, { taste: '味噌', type: '太麺' }))
  assert.ok(!matches(ramen, { taste: '塩' }))
})

test('未許可キーを拒否する', () => {
  assert.ok(!matches(ramen, { name: '浜松', taste: '味噌' }))
  assert.ok(!matches(ramen, { open_now: 'false' }))
})

test('営業の開始・終了時刻を含み、休憩中と閉店後を除外する', () => {
  for (const time of ['11:00', '14:00', '18:00', '0:01', '02:00']) {
    assert.ok(matches(ramen, { time }), time)
  }
  for (const time of ['10:59', '15:00', '02:01', '5:30', '25:00']) {
    assert.ok(!matches(ramen, { time }), time)
  }
})

test('午前5時は前日の営業に含め、未設定の2枠目を無視する', () => {
  const overnight = { ...ramen, time_close_2: '05:00:00' }
  assert.ok(matches(overnight, { time: '5:00' }))
  assert.ok(!matches(overnight, { time: '5:01' }))
  assert.ok(!matches({ ...ramen, time_open_2: null, time_close_2: null }, { time: '00:00' }))
})

test('通常の時刻指定検索（time のみ）は定休日を考慮しない', () => {
  const allClosed = { ...ramen, day_close: ['日', '月', '火', '水', '木', '金', '土'] }
  assert.ok(matches(allClosed, { time: '12:00' }, jst('2026-12-29T12:00:00')))
  assert.ok(matches(allClosed, { time: '01:00' }, jst('2026-12-30T01:00:00')))
  assert.ok(!matches(allClosed, { time: '15:00' }, jst('2026-12-29T15:00:00')))
})

test('日本時間で日付が変わった時点で新着の境界日と曜日を更新する', () => {
  const beforeMidnight = new Date('2026-12-29T14:59:59Z') // 2026-12-29 23:59:59 JST (火)
  const midnight = new Date('2026-12-29T15:00:00Z') // 2026-12-30 00:00:00 JST (水)
  assert.equal(japanTime(midnight), '00:00')
  assert.equal(japanDate(midnight), '2026-12-30')
  assert.equal(recentCutoff(beforeMidnight), '2025-12-29')
  assert.equal(recentCutoff(midnight), '2025-12-30')
  assert.equal(japanWeekday(beforeMidnight), '火')
  assert.equal(japanWeekday(midnight), '水')
})

test('0:00〜5:00 の営業曜日は前日扱いとし、5:01 から当日扱いとする', () => {
  // 2026-12-30 は水曜日
  assert.equal(japanBusinessWeekday(jst('2026-12-29T23:59:00')), '火')
  assert.equal(japanBusinessWeekday(jst('2026-12-30T00:00:00')), '火')
  assert.equal(japanBusinessWeekday(jst('2026-12-30T05:00:00')), '火')
  assert.equal(japanBusinessWeekday(jst('2026-12-30T05:00:59')), '火')
  assert.equal(japanBusinessWeekday(jst('2026-12-30T05:01:00')), '水')

  // 日曜深夜（2026-12-27 は日曜日）は土曜営業扱い
  assert.equal(japanWeekday(jst('2026-12-27T01:00:00')), '日')
  assert.equal(japanBusinessWeekday(jst('2026-12-27T01:00:00')), '土')
  assert.equal(japanBusinessWeekday(jst('2026-12-27T05:01:00')), '日')
})

test('現在営業中検索は定休日の店舗を除外し、営業日の営業時間内のみ一致する', () => {
  const closedTue = { ...ramen, day_close: ['火'] }
  // 2026-12-28 月曜・2026-12-29 火曜・2026-12-30 水曜
  assert.ok(matches(closedTue, { open_now: 'true' }, jst('2026-12-28T12:00:00')))
  assert.ok(!matches(closedTue, { open_now: 'true' }, jst('2026-12-28T15:00:00')))
  assert.ok(!matches(closedTue, { open_now: 'true' }, jst('2026-12-29T12:00:00')))
  assert.ok(!matches(closedTue, { open_now: 'true' }, jst('2026-12-29T19:00:00')))
  assert.ok(matches(closedTue, { open_now: 'true' }, jst('2026-12-30T12:00:00')))
  assert.ok(matches({ ...ramen, day_close: undefined }, { open_now: 'true' }, jst('2026-12-29T12:00:00')))
})

test('現在営業中検索は 0:00〜5:00 の深夜営業枠を前日営業の延長として定休日判定する', () => {
  const closedTue = { ...ramen, time_close_2: '05:00:00', day_close: ['火'] }

  // 火曜 01:00 / 05:00 は月曜営業の延長なので営業中
  assert.ok(matches(closedTue, { open_now: 'true' }, jst('2026-12-29T01:00:00')))
  assert.ok(matches(closedTue, { open_now: 'true' }, jst('2026-12-29T05:00:00')))

  // 水曜 01:00 / 05:00 は火曜（定休日）の延長なので休業
  assert.ok(!matches(closedTue, { open_now: 'true' }, jst('2026-12-30T01:00:00')))
  assert.ok(!matches(closedTue, { open_now: 'true' }, jst('2026-12-30T05:00:00')))

  // 朝ラー（6:00〜14:00）は 5:01 以降なので当日曜日で判定
  const morningWedClosed = {
    ...ramen, time_open: '06:00:00', time_close: '14:00:00', time_open_2: null, time_close_2: null,
    day_close: ['水'],
  }
  assert.ok(matches(morningWedClosed, { open_now: 'true' }, jst('2026-12-29T06:00:00')))
  assert.ok(!matches(morningWedClosed, { open_now: 'true' }, jst('2026-12-30T06:00:00')))

  // 土曜定休の店舗は日曜 01:00 に休業、日曜 12:00 は営業
  const closedSat = { ...ramen, day_close: ['土'] }
  assert.ok(!isOpenNow(closedSat, jst('2026-12-27T01:00:00')))
  assert.ok(isOpenNow(closedSat, jst('2026-12-27T12:00:00')))

  // 日曜定休の店舗は日曜 01:00（土曜営業枠）は営業、日曜 12:00 は休業
  const closedSun = { ...ramen, day_close: ['日'] }
  assert.ok(isOpenNow(closedSun, jst('2026-12-27T01:00:00')))
  assert.ok(!isOpenNow(closedSun, jst('2026-12-27T12:00:00')))
})

test('多様な day_close 表記を正しく解釈し、不定休や第N曜日を誤除外しない', () => {
  // 毎週固定の定休日表記
  assert.deepEqual([...parseClosedWeekdays(['月'])], ['月'])
  assert.deepEqual([...parseClosedWeekdays(['月曜'])], ['月'])
  assert.deepEqual([...parseClosedWeekdays(['月曜日'])], ['月'])
  assert.deepEqual([...parseClosedWeekdays(['毎週月曜日'])], ['月'])
  assert.deepEqual([...parseClosedWeekdays(['月曜定休'])], ['月'])
  assert.deepEqual([...parseClosedWeekdays(['日曜日'])], ['日'])
  assert.deepEqual([...parseClosedWeekdays(['水', '木'])], ['水', '木'])
  assert.deepEqual([...parseClosedWeekdays(['水・木'])], ['水', '木'])
  assert.deepEqual([...parseClosedWeekdays(['水、木'])], ['水', '木'])
  assert.deepEqual([...parseClosedWeekdays(['水,木'])], ['水', '木'])
  assert.deepEqual([...parseClosedWeekdays(['月・火曜'])], ['月', '火'])
  assert.deepEqual([...parseClosedWeekdays(['月曜・火曜日'])], ['月', '火'])
  assert.deepEqual([...parseClosedWeekdays(['水木'])], ['水', '木'])

  // 非固定・条件付き・無休表記は誤除外しない
  for (const raw of [
    ['年中無休'],
    ['無休'],
    ['なし'],
    ['不定休'],
    ['第1・3火曜'],
    ['第2・4水曜日'],
    ['隔週木曜'],
    ['毎月第2水曜'],
    ['祝日'],
    ['月曜（祝日の場合は営業）'],
    [''],
    [],
  ]) {
    assert.equal(parseClosedWeekdays(raw).size, 0, JSON.stringify(raw))
  }

  // 混在時は確定曜日のみ除外し、非固定表記は誤除外しない
  const mixed = { ...ramen, day_close: ['月', '第1・3火曜'] }
  assert.ok(isClosedOnWeekday(mixed, '月'))
  assert.ok(!isClosedOnWeekday(mixed, '火'))
  assert.ok(!matches(mixed, { open_now: 'true' }, jst('2026-12-28T12:00:00'))) // 月
  assert.ok(matches(mixed, { open_now: 'true' }, jst('2026-12-29T12:00:00'))) // 火

  // 「祝日」で日曜日に誤除外されないこと、「月曜日」「水・木」が現在営業中検索で除外されること
  assert.ok(matches({ ...ramen, day_close: ['祝日'] }, { open_now: 'true' }, jst('2026-12-27T12:00:00')))
  assert.ok(!matches({ ...ramen, day_close: ['月曜日'] }, { open_now: 'true' }, jst('2026-12-28T12:00:00')))
  assert.ok(!matches({ ...ramen, day_close: ['水・木'] }, { open_now: 'true' }, jst('2026-12-30T12:00:00')))
  assert.ok(!matches({ ...ramen, day_close: ['水・木'] }, { open_now: 'true' }, jst('2026-12-31T12:00:00')))
})
