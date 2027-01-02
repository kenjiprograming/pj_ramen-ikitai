import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cleanArticle, articleExcerpt } from '../server/utils/article.ts'

test('記事本文は許可されたタグとリンクだけを残す', () => {
  const input = '<p onclick="x()">麺 &amp; 塩<script>hidden()</script><a href="javascript:x()">店</a></p>'
  assert.equal(cleanArticle(input), '<p>麺 &amp; 塩<a>店</a></p>')
  assert.equal(cleanArticle('<a href="https://example.com/">店舗</a>'), '<a href="https://example.com/">店舗</a>')
  assert.equal(cleanArticle('<a href="https://example.com/" target="_blank">店舗</a>'), '<a href="https://example.com/">店舗</a>')
  assert.equal(cleanArticle('<a href="//example.com/">店舗</a>'), '<a>店舗</a>')
})

test('抜粋はタグとスクリプトを除き、文字参照をプレーンテキストに戻す', () => {
  assert.equal(articleExcerpt('<p>麺 &amp; 塩 &lt;辛口&gt;</p><script>hidden()</script>'), '麺 & 塩 <辛口>')
  assert.equal(articleExcerpt('<p>&amp;lt;</p>'), '&lt;')
})

test('抜粋は50文字を超える場合だけ省略し、絵文字の途中で切らない', () => {
  const text = '麺'.repeat(49) + '🍜'
  assert.equal(articleExcerpt(text), text)
  assert.equal(articleExcerpt(text + '店'), text + '…')
})
