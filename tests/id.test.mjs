import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseRecordId } from '../shared/utils/id.ts'

test('正の安全な整数を表す10進文字列だけを受け付ける', () => {
  assert.equal(parseRecordId('1'), 1)
  assert.equal(parseRecordId('9007199254740991'), Number.MAX_SAFE_INTEGER)
  for (const input of [null, undefined, 1, ['1'], '', '0', '01', '-1', '1.5', '1e3', ' 1',
    '1\n', '9007199254740992', '?recent=true', '?latest=true', '../articles/1']) {
    assert.equal(parseRecordId(input), null, String(input))
  }
})
