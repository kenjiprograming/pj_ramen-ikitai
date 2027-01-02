import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cleanArticle, articleExcerpt } from '../server/utils/article.ts'
import {
  ARTICLE_ALLOWED_TAGS,
  ARTICLE_ALLOWED_TAG_GUIDES,
} from '../shared/utils/articleSanitize/policy.ts'
import { isAllowedArticleHref } from '../shared/utils/articleSanitize/html.ts'
import { sanitizeArticleHtml } from '../shared/utils/articleSanitize/sanitize.ts'

test('記事本文は許可されたタグとリンクだけを残す', () => {
  const input = '<p onclick="x()">麺 &amp; 塩<script>hidden()</script><a href="javascript:x()">店</a></p>'
  assert.equal(cleanArticle(input), '<p>麺 &amp; 塩<a>店</a></p>')
  assert.equal(cleanArticle('<a href="https://example.com/">店舗</a>'), '<a href="https://example.com/">店舗</a>')
  assert.equal(cleanArticle('<a href="https://example.com/" target="_blank">店舗</a>'), '<a href="https://example.com/">店舗</a>')
  assert.equal(cleanArticle('<a href="//example.com/">店舗</a>'), '<a>店舗</a>')
})

test('クライアントプレビュー用サニタイザはサーバー cleanArticle と等価な結果を返す', () => {
  const cases = [
    '',
    'プレーンテキストのみ\n改行あり',
    '1 < 2 && 3 > 1',
    '<p onclick="x()" class="foo" style="color:red">麺 &amp; 塩 &lt;辛口&gt; &quot;特選&quot; &nbsp;限定</p>',
    '<h2>見出し</h2><h3>小見出し</h3><p>段落<br>改行<br/>あり</p><ul><li>項目1</li><li>項目2</li></ul><ol><li>手順1</li></ol><blockquote>引用文</blockquote><strong>強調</strong><em>斜体</em><b>太字</b><i>傾き</i>',
    '<A HREF="https://example.com/shop?a=1&b=2" target="_blank" rel="noopener">店舗</A>',
    '<a href="http://example.com">HTTP</a>',
    '<a href="/ramen">サイト内リンク</a>',
    '<a href="#top">ページ内リンク</a>',
    '<a href="ramen-1.html">相対パス</a>',
    '<a href="./ramen-1.html">ドット相対</a>',
    '<a href="../ramen">親相対</a>',
    '<a href="/a:b">コロン含む相対</a>',
    '<a href="https://example.com/?q=a&quot;b&lt;c&gt;">特殊文字URL</a>',
    '<a href="//example.com/">プロトコル相対</a>',
    '<a href="/\\example.com">スラッシュバックスラッシュ</a>',
    '<a href="\\/example.com">バックスラッシュスラッシュ</a>',
    '<a href="\\\\example.com">二重バックスラッシュ</a>',
    '<a href="javascript:alert(1)">JS</a>',
    '<a href="  JavaScript:alert(1)">JS大文字空白</a>',
    '<a href="java&#x09;script:alert(1)">JSタブ数値参照</a>',
    '<a href="&#106;&#97;&#118;&#97;&#115;&#99;&#114;&#105;&#112;&#116;&#58;alert(1)">JS10進数値参照</a>',
    '<a href="&#106avascript:alert(1)">セミコロン省略数値参照</a>',
    '<a href="javascript&colon;alert(1)">JS名前参照</a>',
    '<a href="&sol;&sol;evil.com">名前参照プロトコル相対</a>',
    '<a href="data:text/html,<script>alert(1)</script>">dataスキーム</a>',
    '<a href="mailto:test@example.com">mailto</a>',
    '<a href="foo:bar">未知スキーム</a>',
    '<a href="">空href</a>',
    '<a href="https://example.com" href="javascript:alert(1)">重複属性</a>',
    '<div>囲み<span>テキスト</span></div>',
    '<img src="x" onerror="alert(1)">',
    '<svg onload="alert(1)"><script>alert(1)</script></svg>',
    '<script>alert(1)</script><style>body{display:none}</style><textarea><b>x</b></textarea><option>opt</option><xmp><b>y</b></xmp><p>安全</p>',
    '<!-- コメント --><p>本文</p>',
    '<<script>alert(1)</script>',
    '<p title=">"><script>alert(1)</script></p>',
    '<![CDATA[<script>alert(1)</script>]]>',
    '<p><b>未閉じタグ',
    '<b><i>交差閉じ</b></i>',
    '<p>第1段落<p>第2段落</p>',
    '<ul><li>項目A<li>項目B</ul>',
    '<a href="https://example.com/1">1<a href="https://example.com/2">2</a></a>',
    '<noscript><img src=x onerror=alert(1)></noscript>',
    '<iframe src="https://evil.com">代替文</iframe>',
  ]

  for (const input of cases) {
    assert.equal(
      sanitizeArticleHtml(input),
      cleanArticle(input),
      `Mismatch for input: ${JSON.stringify(input)}`,
    )
  }
})

test('isAllowedArticleHref は許可スキームと相対パスのみを通す', () => {
  assert.equal(isAllowedArticleHref('https://example.com/path'), true)
  assert.equal(isAllowedArticleHref('http://example.com'), true)
  assert.equal(isAllowedArticleHref('/ramen'), true)
  assert.equal(isAllowedArticleHref('#section'), true)
  assert.equal(isAllowedArticleHref('ramen-1.html'), true)

  assert.equal(isAllowedArticleHref(''), false)
  assert.equal(isAllowedArticleHref('   '), false)
  assert.equal(isAllowedArticleHref('//example.com'), false)
  assert.equal(isAllowedArticleHref('/\\example.com'), false)
  assert.equal(isAllowedArticleHref('javascript:alert(1)'), false)
  assert.equal(isAllowedArticleHref('java\tscript:alert(1)'), false)
  assert.equal(isAllowedArticleHref('data:text/html,hi'), false)
  assert.equal(isAllowedArticleHref('mailto:a@example.com'), false)
})

test('許可タグ案内定義は許可タグ一覧と過不足なく一致する', () => {
  assert.deepEqual(
    ARTICLE_ALLOWED_TAG_GUIDES.map(guide => guide.tag),
    [...ARTICLE_ALLOWED_TAGS],
  )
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
