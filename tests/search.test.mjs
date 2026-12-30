import { test } from 'node:test'
import assert from 'node:assert/strict'
import { matches } from '../shared/utils/search.ts'
import { japanDate, japanTime, recentCutoff } from '../shared/utils/japanTime.ts'

const ramen = {
  name: '浜松麺屋', address: '浜松市中央区', type: '濃厚太麺', taste: '味噌',
  time_open: '11:00:00', time_close: '14:00:00', time_open_2: '18:00:00', time_close_2: '02:00:00',
}

test('複数語は項目を横断して AND 検索し、こってりを濃厚に変換する', () => {
  assert.ok(matches(ramen, { all: '中央区　こってり 味噌' }))
  assert.ok(!matches(ramen, { all: '中央区 塩' }))
  assert.ok(matches(ramen, { taste: '味噌', type: '太麺' }))
  assert.ok(!matches(ramen, { taste: '塩' }))
})

test('未許可キーを拒否する', () => {
  assert.ok(!matches(ramen, { name: '浜松', taste: '味噌' }))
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

test('日本時間で日付が変わった時点で新着の境界日を更新する', () => {
  const midnight = new Date('2026-12-29T15:00:00Z')
  assert.equal(japanTime(midnight), '00:00')
  assert.equal(japanDate(midnight), '2026-12-30')
  assert.equal(recentCutoff(new Date('2026-12-29T14:59:59Z')), '2025-12-29')
  assert.equal(recentCutoff(new Date('2026-12-29T15:00:00Z')), '2025-12-30')
})
