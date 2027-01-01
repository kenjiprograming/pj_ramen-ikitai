import assert from 'node:assert/strict'
import test from 'node:test'
import { POLICY_LINKS, policyRedirectPath } from '../shared/utils/policy.ts'

test('フッター用のポリシーリンクが Web ページを指している', () => {
  assert.deepEqual(POLICY_LINKS, [
    { to: '/site-policy', label: 'このサイトについて' },
    { to: '/privacy-policy', label: '個人情報保護方針' },
  ])
})

test('旧 PDF URL は対応する Web ページへ 301 リダイレクト先を返す', () => {
  assert.equal(policyRedirectPath('/pdf/site-policy.pdf'), '/site-policy')
  assert.equal(policyRedirectPath('/pdf/privacy-policy.pdf'), '/privacy-policy')
  assert.equal(policyRedirectPath('/PDF/SITE-POLICY.PDF'), '/site-policy')
  assert.equal(policyRedirectPath('/pdf/privacy-policy.pdf?v=1'), '/privacy-policy')
  assert.equal(policyRedirectPath('/pdf/site-policy.pdf#page=2'), '/site-policy')
})

test('旧 PDF 以外のパスはリダイレクトしない', () => {
  assert.equal(policyRedirectPath('/site-policy'), null)
  assert.equal(policyRedirectPath('/privacy-policy'), null)
  assert.equal(policyRedirectPath('/pdf/other.pdf'), null)
  assert.equal(policyRedirectPath('/pdf/site-policy.pdf/extra'), null)
  assert.equal(policyRedirectPath('/ramen'), null)
  assert.equal(policyRedirectPath(''), null)
  assert.equal(policyRedirectPath(undefined), null)
})
