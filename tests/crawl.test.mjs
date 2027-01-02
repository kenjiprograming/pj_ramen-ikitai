import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildRobotsTxt,
  isDisallowedCrawlPath,
  isProductionIndexableHost,
  NOINDEX_ROBOTS_TAG,
  normalizeHost,
  resolveRobotsTagHeader,
} from '../shared/utils/crawl.ts'

test('normalizeHost は大文字小文字・前後空白・ポート番号を正規化する', () => {
  assert.equal(normalizeHost('WWW.RAMEN-IKITAI.COM'), 'www.ramen-ikitai.com')
  assert.equal(normalizeHost('  www.ramen-ikitai.com:443  '), 'www.ramen-ikitai.com')
  assert.equal(normalizeHost('localhost:3000'), 'localhost')
  assert.equal(normalizeHost('[::1]:3000'), '[::1]')
  assert.equal(normalizeHost(''), '')
  assert.equal(normalizeHost(undefined), '')
})

test('isProductionIndexableHost は本番正規ホストかつ非 Preview のみ true を返す', () => {
  assert.equal(isProductionIndexableHost({ host: 'www.ramen-ikitai.com', previewMode: false }), true)
  assert.equal(isProductionIndexableHost({ host: 'WWW.RAMEN-IKITAI.COM:443', previewMode: 'false' }), true)

  assert.equal(isProductionIndexableHost({ host: 'www.ramen-ikitai.com', previewMode: true }), false)
  assert.equal(isProductionIndexableHost({ host: 'www.ramen-ikitai.com', previewMode: 'true' }), false)
  assert.equal(isProductionIndexableHost({ host: 'ramen-ikitai.com', previewMode: false }), false)
  assert.equal(
    isProductionIndexableHost({
      host: 'ramen-ikitai-prd.example.workers.dev',
      previewMode: false,
    }),
    false,
  )
  assert.equal(isProductionIndexableHost({ host: 'localhost:3000', previewMode: false }), false)
  assert.equal(isProductionIndexableHost({ host: undefined, previewMode: false }), false)
})

test('isDisallowedCrawlPath は /admin と /login 配下のみ true を返す', () => {
  assert.equal(isDisallowedCrawlPath('/admin'), true)
  assert.equal(isDisallowedCrawlPath('/admin/'), true)
  assert.equal(isDisallowedCrawlPath('/admin/ramen/1/edit'), true)
  assert.equal(isDisallowedCrawlPath('/ADMIN/article'), true)
  assert.equal(isDisallowedCrawlPath('//admin'), true)
  assert.equal(isDisallowedCrawlPath('/login'), true)
  assert.equal(isDisallowedCrawlPath('/login?next=/admin'), true)

  assert.equal(isDisallowedCrawlPath('/ramen'), false)
  assert.equal(isDisallowedCrawlPath('/administrator'), false)
  assert.equal(isDisallowedCrawlPath('/login-help'), false)
  assert.equal(isDisallowedCrawlPath('/detail/ramen-1.html'), false)
  assert.equal(isDisallowedCrawlPath(undefined), false)
})

test('buildRobotsTxt は本番正規ホスト（非 Preview）で管理系を拒否し Sitemap を出力する', () => {
  const robots = buildRobotsTxt({ host: 'www.ramen-ikitai.com', previewMode: false })
  assert.equal(
    robots,
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /login',
      '',
      'Sitemap: https://www.ramen-ikitai.com/sitemap.xml',
      '',
    ].join('\n'),
  )
})

test('buildRobotsTxt は非本番ホストおよび Preview で全拒否を返す', () => {
  const expected = ['User-agent: *', 'Disallow: /', ''].join('\n')

  assert.equal(
    buildRobotsTxt({ host: 'ramen-ikitai-prd.example.workers.dev', previewMode: false }),
    expected,
  )
  assert.equal(
    buildRobotsTxt({ host: 'abc123-ramen-ikitai-prd.example.workers.dev', previewMode: true }),
    expected,
  )
  assert.equal(
    buildRobotsTxt({ host: 'www.ramen-ikitai.com', previewMode: true }),
    expected,
  )
  assert.equal(
    buildRobotsTxt({ host: 'localhost:3000', previewMode: false }),
    expected,
  )
  assert.equal(
    buildRobotsTxt({ host: 'ramen-ikitai.com', previewMode: false }),
    expected,
  )
  assert.equal(
    buildRobotsTxt({ host: undefined, previewMode: false }),
    expected,
  )
})

test('resolveRobotsTagHeader は非本番ホスト・Preview・管理系パスに noindex, nofollow を返す', () => {
  assert.equal(
    resolveRobotsTagHeader({ host: 'www.ramen-ikitai.com', previewMode: false, path: '/ramen' }),
    null,
  )
  assert.equal(
    resolveRobotsTagHeader({ host: 'www.ramen-ikitai.com', previewMode: false, path: '/sitemap.xml' }),
    null,
  )
  assert.equal(
    resolveRobotsTagHeader({ host: 'ramen-ikitai.com', previewMode: false, path: '/ramen' }),
    null,
  )

  assert.equal(
    resolveRobotsTagHeader({ host: 'www.ramen-ikitai.com', previewMode: false, path: '/admin' }),
    NOINDEX_ROBOTS_TAG,
  )
  assert.equal(
    resolveRobotsTagHeader({ host: 'www.ramen-ikitai.com', previewMode: false, path: '/login' }),
    NOINDEX_ROBOTS_TAG,
  )
  assert.equal(
    resolveRobotsTagHeader({ host: 'www.ramen-ikitai.com', previewMode: true, path: '/ramen' }),
    NOINDEX_ROBOTS_TAG,
  )
  assert.equal(
    resolveRobotsTagHeader({ host: 'ramen-ikitai.com', previewMode: true, path: '/ramen' }),
    NOINDEX_ROBOTS_TAG,
  )
  assert.equal(
    resolveRobotsTagHeader({
      host: 'ramen-ikitai-prd.example.workers.dev',
      previewMode: false,
      path: '/ramen',
    }),
    NOINDEX_ROBOTS_TAG,
  )
  assert.equal(
    resolveRobotsTagHeader({
      host: 'pr-28-ramen-ikitai-prd.example.workers.dev',
      previewMode: true,
      path: '/ramen',
    }),
    NOINDEX_ROBOTS_TAG,
  )
  assert.equal(
    resolveRobotsTagHeader({ host: 'localhost:3000', previewMode: false, path: '/ramen' }),
    NOINDEX_ROBOTS_TAG,
  )
  assert.equal(
    resolveRobotsTagHeader({ host: undefined, previewMode: false, path: '/ramen' }),
    NOINDEX_ROBOTS_TAG,
  )
})
