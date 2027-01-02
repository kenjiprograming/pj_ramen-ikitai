import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isClosedOnWeekday, isOpenNow, matches, parseClosedWeekdays } from '../shared/utils/search.ts'
import {
  areSearchQueriesEqual,
  buildSearchConditions,
  hasSearchKeywordToken,
  normalizeSearchQuery,
  parseSearchQuery,
  removeSearchCondition,
  setSearchKeyword,
  setSearchTime,
  toggleOpenNow,
  toggleSearchFilter,
  toggleSearchKeywordToken,
} from '../shared/utils/searchQuery.ts'
import { buildGoogleMapsUrl } from '../shared/utils/maps.ts'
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
  day_close: [], hours_note: null, verified_at: null,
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

test('複合条件（all・type・taste・time・open_now）を AND 結合で評価する', () => {
  const closedTue = { ...ramen, day_close: ['火'] }
  const monLunch = jst('2026-12-28T12:00:00')
  const tueLunch = jst('2026-12-29T12:00:00')
  const monDinner = jst('2026-12-28T19:00:00')

  assert.ok(matches(closedTue, { all: '中央区 こってり', type: '濃厚太麺', taste: '味噌', time: '12:00' }, monLunch))
  assert.ok(!matches(closedTue, { all: '中央区', type: '濃厚太麺', taste: '塩', time: '12:00' }, monLunch))
  assert.ok(!matches(closedTue, { all: '浜名区', type: '濃厚太麺', taste: '味噌', time: '12:00' }, monLunch))
  assert.ok(!matches(closedTue, { all: '中央区', type: '細麺', taste: '味噌', time: '12:00' }, monLunch))
  assert.ok(!matches(closedTue, { all: '中央区', type: '濃厚太麺', taste: '味噌', time: '15:00' }, monLunch))

  // open_now と他条件の併用
  assert.ok(matches(closedTue, { all: '中央区', taste: '味噌', open_now: 'true' }, monLunch))
  assert.ok(!matches(closedTue, { all: '中央区', taste: '味噌', open_now: 'true' }, tueLunch))
  assert.ok(!matches(closedTue, { all: '中央区', taste: '塩', open_now: 'true' }, monLunch))

  // open_now=true と time を同時指定した場合は双方を AND 評価する
  assert.ok(matches(closedTue, { open_now: 'true', time: '12:00' }, monDinner))
  assert.ok(!matches(closedTue, { open_now: 'true', time: '15:00' }, monDinner))
  assert.ok(!matches(closedTue, { open_now: 'true', time: '12:00' }, tueLunch))
})

test('複合条件でも未許可キー・不正値・配列を拒否し、許可キーの空値は未指定として扱う', () => {
  const monLunch = jst('2026-12-28T12:00:00')

  // 未許可キーは all や open_now と併用しても拒否
  assert.ok(!matches(ramen, { all: '浜松', name: '浜松' }, monLunch))
  assert.ok(!matches(ramen, { open_now: 'true', unknown: '1' }, monLunch))
  assert.ok(!matches(ramen, { time: '12:00', recent: 'false' }, monLunch))
  assert.ok(!matches(ramen, { name: '' }, monLunch))

  // 不正な値・配列は拒否
  assert.ok(!matches(ramen, { all: '浜松', open_now: 'false' }, monLunch))
  assert.ok(!matches(ramen, { taste: ['味噌', '塩'] }, monLunch))
  assert.ok(!matches(ramen, { all: '浜松', time: '25:00' }, monLunch))

  // 許可キーの空文字・空白・undefined は未指定扱い
  assert.ok(matches(ramen, {}, monLunch))
  assert.ok(matches(ramen, { all: '', type: '  ', taste: '', time: '', open_now: '' }, monLunch))
  assert.ok(matches(ramen, { all: '   ', time: '', open_now: undefined, taste: '味噌' }, monLunch))
  assert.ok(!matches(ramen, { all: '', taste: '塩' }, monLunch))

  assert.deepEqual(parseSearchQuery({ all: ' 中央区 ', time: '', open_now: 'true' }), {
    valid: true,
    query: { all: '中央区', open_now: 'true' },
  })
  assert.deepEqual(parseSearchQuery({ all: '中央区', name: '浜松' }), {
    valid: false,
    query: {},
  })
})

test('検索条件サマリー生成と条件の追加・切り替え・解除が整合する', () => {
  const query = { all: '中央区 味噌', type: '濃厚太麺', taste: '味噌', time: '12:00', open_now: 'true' }
  assert.deepEqual(buildSearchConditions(query), [
    { key: 'all', value: '中央区 味噌', label: 'キーワード：中央区 味噌' },
    { key: 'type', value: '濃厚太麺', label: '系統：濃厚太麺' },
    { key: 'taste', value: '味噌', label: '味：味噌' },
    { key: 'time', value: '12:00', label: '営業時間：12:00' },
    { key: 'open_now', value: 'true', label: '現在営業中' },
  ])

  // 空値・配列・未許可キーの正規化
  assert.deepEqual(normalizeSearchQuery({ all: '  ', taste: ['塩', '醤油'], open_now: 'false', extra: 'x' }), {
    taste: '塩',
  })

  // 個別解除
  assert.deepEqual(removeSearchCondition({ all: '中央区', taste: '味噌' }, 'taste'), { all: '中央区' })
  assert.deepEqual(removeSearchCondition({ all: '中央区' }, 'all'), {})

  // 系統・味のトグルと他条件維持
  assert.deepEqual(toggleSearchFilter({ all: '中央区' }, 'taste', '味噌'), { all: '中央区', taste: '味噌' })
  assert.deepEqual(toggleSearchFilter({ all: '中央区', taste: '味噌' }, 'taste', '味噌'), { all: '中央区' })
  assert.deepEqual(toggleSearchFilter({ all: '中央区', taste: '味噌' }, 'taste', '塩'), { all: '中央区', taste: '塩' })

  // 区トークンの切り替え・他キーワード維持・解除
  const areas = ['中央区', '浜名区', '天竜区']
  assert.deepEqual(toggleSearchKeywordToken({}, '中央区', areas), { all: '中央区' })
  assert.deepEqual(toggleSearchKeywordToken({ all: '中央区', taste: '味噌' }, '浜名区', areas), {
    all: '浜名区',
    taste: '味噌',
  })
  assert.deepEqual(toggleSearchKeywordToken({ all: 'チャーシュー', taste: '味噌' }, '中央区', areas), {
    all: '中央区 チャーシュー',
    taste: '味噌',
  })
  assert.deepEqual(toggleSearchKeywordToken({ all: '中央区 チャーシュー' }, '中央区', areas), {
    all: 'チャーシュー',
  })
  assert.ok(hasSearchKeywordToken('中央区 チャーシュー', '中央区'))
  assert.ok(!hasSearchKeywordToken('中央区以外', '中央区'))

  // キーワード設定・時刻と現在営業中の相互排他切替
  assert.deepEqual(setSearchKeyword({ taste: '味噌' }, '  浜松駅  '), { all: '浜松駅', taste: '味噌' })
  assert.deepEqual(setSearchKeyword({ all: '浜松駅', taste: '味噌' }, '   '), { taste: '味噌' })
  assert.deepEqual(setSearchTime({ all: '中央区', open_now: 'true' }, '18:00'), { all: '中央区', time: '18:00' })
  assert.deepEqual(toggleOpenNow({ all: '中央区', time: '18:00' }), { all: '中央区', open_now: 'true' })
  assert.deepEqual(toggleOpenNow({ all: '中央区', open_now: 'true' }), { all: '中央区' })
  assert.ok(areSearchQueriesEqual({ all: '中央区', taste: '味噌' }, { taste: '味噌', all: '中央区' }))
  assert.ok(!areSearchQueriesEqual({ all: '中央区' }, { all: '浜名区' }))
})

test('buildGoogleMapsUrl は店名と住所から安全にエンコードした Google マップ URL を生成し、空値をフォールバックする', () => {
  const full = buildGoogleMapsUrl({ name: '浜松麺屋 テスト軒', address: '浜松市中央区砂山町1-2-3' })
  assert.ok(full)
  assert.ok(full.startsWith('https://www.google.com/maps/search/?api=1&query='))
  const parsedFull = new URL(full)
  assert.equal(parsedFull.searchParams.get('api'), '1')
  assert.equal(parsedFull.searchParams.get('query'), '浜松麺屋 テスト軒 浜松市中央区砂山町1-2-3')

  // 記号を含む場合もクエリパラメータを破壊しない
  const special = buildGoogleMapsUrl({ name: '麺屋 A&B', address: '浜松市中央区1-2 #3?x=1' })
  assert.ok(special)
  const parsedSpecial = new URL(special)
  assert.equal(parsedSpecial.searchParams.get('api'), '1')
  assert.equal(parsedSpecial.searchParams.get('query'), '麺屋 A&B 浜松市中央区1-2 #3?x=1')

  // 住所空文字時は店名へフォールバック
  const addressEmpty = buildGoogleMapsUrl({ name: '浜松麺屋', address: '   ' })
  assert.ok(addressEmpty)
  assert.equal(new URL(addressEmpty).searchParams.get('query'), '浜松麺屋')

  // 店名空文字時は住所へフォールバック
  const nameEmpty = buildGoogleMapsUrl({ name: '', address: '浜松市中央区砂山町1-2-3' })
  assert.ok(nameEmpty)
  assert.equal(new URL(nameEmpty).searchParams.get('query'), '浜松市中央区砂山町1-2-3')

  // どちらも空なら null
  assert.equal(buildGoogleMapsUrl({ name: '  ', address: '' }), null)
})
