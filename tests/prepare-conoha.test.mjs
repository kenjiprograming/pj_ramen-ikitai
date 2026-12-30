import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

function createTar(tarPath, files) {
  const script = `
import io, json, sys, tarfile
tar_path = sys.argv[1]
files = json.loads(sys.stdin.read())
with tarfile.open(tar_path, "w") as tf:
    for name, content in files.items():
        data = content.encode("utf-8")
        info = tarfile.TarInfo(name=name)
        info.size = len(data)
        tf.addfile(info, io.BytesIO(data))
`
  execFileSync('python3', ['-c', script, tarPath], { input: JSON.stringify(files) })
}

function buildSnapshot(dir, overrides = {}) {
  const ramensDb = overrides.ramensDb ?? [
    {
      id: 1,
      name: '麺屋 浜松',
      address: '浜松市中央区1-1',
      type: '濃厚細麺（博多・熊本等）',
      taste: '醤油',
      url: 'https://example.com/1',
      image: 'shop1.jpg',
      time_open: '11:00',
      time_close: '14:30',
      time_open_2: '17:30',
      time_close_2: '20:00',
      date_open: '2024-05-01',
      day_close: '水,木',
      created_at: '2024-05-22 04:53:44',
      updated_at: '2024-06-10 05:03:21',
    },
    {
      id: 5,
      name: '塩そば 天竜',
      address: '浜松市中央区2-2',
      type: 'あっさり細麺（旭川・函館等）',
      taste: '塩',
      url: 'https://example.com/5',
      image: '',
      time_open: '11:00',
      time_close: '15:00',
      time_open_2: '',
      time_close_2: '',
      date_open: '',
      day_close: '',
      created_at: '2024-05-22 04:53:44',
      updated_at: '2024-06-10 05:03:21',
    },
  ]

  const ramenTxt = overrides.ramenTxt ?? ramensDb.map(row => ({
    ...row,
    created_at: '2024-05-22T13:53:44.000000Z',
    updated_at: '2024-06-10T14:03:21.000000Z',
  }))

  const articlesDb = overrides.articlesDb ?? [
    {
      id: 1,
      title: '公開記事',
      content: '本文<br><strong>強調</strong>',
      created_at: '2024-10-01 01:00:00',
      updated_at: '2024-10-01 02:00:00',
    },
    {
      id: 3,
      title: '未公開下書き',
      content: '下書き本文',
      created_at: '2024-10-08 01:00:00',
      updated_at: '2024-10-08 02:00:00',
    },
  ]

  const articleTxt = overrides.articleTxt ?? [{ id: 1, title: '公開記事', content: '本文<br><strong>強調</strong>' }]

  writeFileSync(join(dir, 'ramens.json'), JSON.stringify(ramensDb))
  writeFileSync(join(dir, 'articles.json'), JSON.stringify(articlesDb))

  createTar(join(dir, 'public.tar'), {
    'storage/app/ramen.txt': JSON.stringify(ramenTxt),
    'storage/app/article.txt': JSON.stringify(articleTxt),
    'storage/app/public/upload/shop1.jpg': 'fake-jpeg-bytes',
  })

  createTar(join(dir, 'html.tar'), {
    'public/detail/ramen-1.html': '<h1>麺屋 浜松</h1><img src="/upload/shop1.jpg">',
    'public/detail/ramen-5.html': '<h1>塩そば 天竜</h1>',
    'public/article/ramen-list.html': overrides.articleListHtml ?? '<a href="https://example.com/article/ramen-1.html">公開記事</a>',
    'public/article/ramen-1.html': '<h1>公開記事</h1><div>本文<br><strong>強調</strong></div>',
  })
}

test('prepare-conoha.py は SQL・画像・manifest.json を生成し未公開記事を下書きにする', () => {
  const work = mkdtempSync(join(tmpdir(), 'ramen-prepare-test-'))
  try {
    const snap = join(work, 'snapshot')
    const out = join(work, 'output')
    execFileSync('mkdir', ['-p', snap])
    buildSnapshot(snap)

    execFileSync('python3', ['scripts/prepare-conoha.py', snap, out])

    const manifest = JSON.parse(readFileSync(join(out, 'manifest.json'), 'utf8'))
    assert.deepEqual(manifest.ramen_ids, [1, 5])
    assert.equal(manifest.ramen_next_id, 6)
    assert.deepEqual(manifest.published_article_ids, [1])
    assert.deepEqual(manifest.draft_article_ids, [3])
    assert.equal(manifest.article_next_id, 4)
    assert.equal(manifest.images.length, 1)
    assert.equal(manifest.images[0].path, 'ramens/1-shop1.jpg')
    assert.equal(readFileSync(join(out, 'ramens/1-shop1.jpg'), 'utf8'), 'fake-jpeg-bytes')

    const sql = readFileSync(join(out, 'import.sql'), 'utf8')
    assert.match(sql, /ALTER TABLE public\.ramens ALTER COLUMN id RESTART WITH 6;/)
    assert.match(sql, /ALTER TABLE public\.articles ALTER COLUMN id RESTART WITH 4;/)
    assert.match(sql, /"day_close": \["水", "木"\]/)
    assert.match(sql, /"date_open": null/)
    assert.match(sql, /"published": false/)
    assert.match(sql, /2024-05-22T13:53:44\+09:00/)
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
})

test('prepare-conoha.py は ramen.txt と MySQL の差分や未リンク記事の露出をエラーで拒否する', () => {
  const work = mkdtempSync(join(tmpdir(), 'ramen-prepare-fail-'))
  try {
    const snap1 = join(work, 'snap1')
    execFileSync('mkdir', ['-p', snap1])
    buildSnapshot(snap1, {
      ramenTxt: [
        {
          id: 1,
          name: '別の店舗名',
          address: '浜松市中央区1-1',
          type: '濃厚細麺（博多・熊本等）',
          taste: '醤油',
          url: 'https://example.com/1',
          image: 'shop1.jpg',
          time_open: '11:00',
          time_close: '14:30',
          time_open_2: '17:30',
          time_close_2: '20:00',
          date_open: '2024-05-01',
          day_close: '水,木',
          created_at: '2024-05-22T13:53:44.000000Z',
          updated_at: '2024-06-10T14:03:21.000000Z',
        },
      ],
    })
    const res1 = spawnSync('python3', ['scripts/prepare-conoha.py', snap1, join(work, 'out1')], { encoding: 'utf8' })
    assert.notEqual(res1.status, 0)

    const snap2 = join(work, 'snap2')
    execFileSync('mkdir', ['-p', snap2])
    buildSnapshot(snap2, {
      articleListHtml: '<a href="/article/ramen-1.html">公開記事</a><span>未公開下書き</span>',
    })
    const res2 = spawnSync('python3', ['scripts/prepare-conoha.py', snap2, join(work, 'out2')], { encoding: 'utf8' })
    assert.notEqual(res2.status, 0)
  } finally {
    rmSync(work, { recursive: true, force: true })
  }
})
