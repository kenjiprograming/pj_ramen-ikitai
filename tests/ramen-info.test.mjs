import assert from 'node:assert/strict'
import test from 'node:test'
import {
  formatVerifiedAt,
  normalizeHoursNote,
  normalizeVerifiedAt,
} from '../shared/utils/ramenInfo.ts'

test('normalizeHoursNote は前後空白を除去し、空文字・空白のみ・非文字列を null に正規化する', () => {
  assert.equal(normalizeHoursNote('第2・4木曜定休'), '第2・4木曜定休')
  assert.equal(normalizeHoursNote('  土日祝は11:00〜15:00  '), '土日祝は11:00〜15:00')
  assert.equal(normalizeHoursNote('\u3000スープ切れ終了\n\t'), 'スープ切れ終了')
  assert.equal(normalizeHoursNote('第2木曜定休\n土日祝は11:00〜15:00'), '第2木曜定休\n土日祝は11:00〜15:00')

  assert.equal(normalizeHoursNote(''), null)
  assert.equal(normalizeHoursNote('   \t\n\u3000 '), null)
  assert.equal(normalizeHoursNote(null), null)
  assert.equal(normalizeHoursNote(undefined), null)
  assert.equal(normalizeHoursNote(123), null)
})

test('normalizeVerifiedAt は実在する YYYY-MM-DD 日付のみを正規化し、不正値を null にする', () => {
  assert.equal(normalizeVerifiedAt('2027-01-02'), '2027-01-02')
  assert.equal(normalizeVerifiedAt('  2024-02-29  '), '2024-02-29')
  assert.equal(normalizeVerifiedAt('2026-12-31'), '2026-12-31')

  // 実在しないカレンダー日付は拒否
  assert.equal(normalizeVerifiedAt('2027-02-29'), null)
  assert.equal(normalizeVerifiedAt('2026-02-30'), null)
  assert.equal(normalizeVerifiedAt('2027-04-31'), null)
  assert.equal(normalizeVerifiedAt('2027-13-01'), null)
  assert.equal(normalizeVerifiedAt('2027-00-10'), null)
  assert.equal(normalizeVerifiedAt('2027-01-00'), null)

  // フォーマット違い・空文字・非文字列は拒否
  assert.equal(normalizeVerifiedAt('2027/01/02'), null)
  assert.equal(normalizeVerifiedAt('2027-1-2'), null)
  assert.equal(normalizeVerifiedAt('2027-01-02T00:00:00Z'), null)
  assert.equal(normalizeVerifiedAt('invalid'), null)
  assert.equal(normalizeVerifiedAt(''), null)
  assert.equal(normalizeVerifiedAt('   '), null)
  assert.equal(normalizeVerifiedAt(null), null)
  assert.equal(normalizeVerifiedAt(undefined), null)
  assert.equal(normalizeVerifiedAt(20270102), null)
})

test('formatVerifiedAt は有効な YYYY-MM-DD を YYYY/MM/DD に整形し、未設定・不正値には null を返す', () => {
  assert.equal(formatVerifiedAt('2027-01-02'), '2027/01/02')
  assert.equal(formatVerifiedAt(' 2024-02-29 '), '2024/02/29')
  assert.equal(formatVerifiedAt('2026-12-05'), '2026/12/05')

  assert.equal(formatVerifiedAt('2027-02-29'), null)
  assert.equal(formatVerifiedAt('2027/01/02'), null)
  assert.equal(formatVerifiedAt(''), null)
  assert.equal(formatVerifiedAt(null), null)
  assert.equal(formatVerifiedAt(undefined), null)
})
