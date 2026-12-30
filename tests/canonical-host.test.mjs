import assert from 'node:assert/strict'
import test from 'node:test'
import { canonicalRedirectUrl } from '../shared/utils/canonicalHost.ts'

test('apex ドメインは www.ramen-ikitai.com へ正規化する', () => {
  assert.equal(canonicalRedirectUrl('ramen-ikitai.com', '/'), 'https://www.ramen-ikitai.com/')
  assert.equal(
    canonicalRedirectUrl('RAMEN-IKITAI.COM:443', '/ramen/search?keyword=%E5%A1%A9'),
    'https://www.ramen-ikitai.com/ramen/search?keyword=%E5%A1%A9',
  )
  assert.equal(
    canonicalRedirectUrl('ramen-ikitai.com', '/detail/ramen-1.html'),
    'https://www.ramen-ikitai.com/detail/ramen-1.html',
  )
  assert.equal(
    canonicalRedirectUrl('ramen-ikitai.com', '//evil.example/path'),
    'https://www.ramen-ikitai.com/evil.example/path',
  )
})

test('www や workers.dev や localhost はリダイレクトしない', () => {
  assert.equal(canonicalRedirectUrl('www.ramen-ikitai.com', '/ramen'), null)
  assert.equal(canonicalRedirectUrl('ramen-ikitai-prd.iamkenji-programing.workers.dev', '/ramen'), null)
  assert.equal(canonicalRedirectUrl('localhost:3000', '/ramen'), null)
  assert.equal(canonicalRedirectUrl('', '/ramen'), null)
  assert.equal(canonicalRedirectUrl(undefined, '/ramen'), null)
})
