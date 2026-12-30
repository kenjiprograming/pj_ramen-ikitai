import assert from 'node:assert/strict'
import test from 'node:test'
import { isPreviewMode } from '../shared/utils/preview.ts'

test('Preview モードは true / "true" / "1" のみ有効と判定する', () => {
  assert.equal(isPreviewMode(true), true)
  assert.equal(isPreviewMode('true'), true)
  assert.equal(isPreviewMode('1'), true)

  assert.equal(isPreviewMode(false), false)
  assert.equal(isPreviewMode('false'), false)
  assert.equal(isPreviewMode('0'), false)
  assert.equal(isPreviewMode(''), false)
  assert.equal(isPreviewMode(undefined), false)
  assert.equal(isPreviewMode(null), false)
})
