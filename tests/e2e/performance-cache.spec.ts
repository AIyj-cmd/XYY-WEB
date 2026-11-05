import { expect, test } from '@playwright/test'
import {
  startPerformanceCacheFixture,
  type PerformanceCacheFixture,
} from '../helpers/performance-cache-fixture'

let fixture: PerformanceCacheFixture

test.describe('public HTML cache with real Astro rendering and a local CMS fixture', () => {
  test.beforeEach(async () => {
    fixture = await startPerformanceCacheFixture()
  })
  test.afterEach(async () => fixture?.close())

  test('reuses homepage and article HTML while negotiating Brotli and gzip on each hit', async () => {
    for (const path of ['/', '/news/english-news-live']) {
      const first = await fixture.get(path)
      expect(first.status).toBe(200)
      expect(first.headers['x-page-cache']).toBe('MISS')
      for (const encoding of ['identity', 'br', 'gzip']) {
        const hit = await fixture.get(path, { 'Accept-Encoding': encoding })
        expect(hit.status).toBe(200)
        expect(hit.headers['x-page-cache']).toBe('HIT')
        expect(hit.headers['content-encoding']).toBe(encoding === 'identity' ? undefined : encoding)
        expect(hit.body).toBe(first.body)
        expect(hit.headers['x-frame-options']).toBe('SAMEORIGIN')
        expect(hit.headers['cache-control']).toBe('public, max-age=60, s-maxage=300')
        expect(Number(hit.headers.age)).toBeGreaterThanOrEqual(0)
      }
    }
  })

  test('isolates Chinese and English category/all keys while sharing reviewed UTM requests', async () => {
    const chinese = fixture.chineseRecords[0]
    fixture.cms.setChineseRecords([
      ...Array.from({ length: 12 }, (_, index) => ({
        ...chinese,
        id: 3000 + index,
        slug: `cache-industry-${index}`,
        title: `缓存行业样本${index}`,
        category: '行业资讯',
      })),
      {
        ...chinese,
        id: 4000,
        slug: 'cache-logistics',
        title: '缓存物流样本',
        category: '物流干货',
      },
    ])
    const english = fixture.englishRecords[0]
    fixture.cms.setEnglishRecords([
      ...Array.from({ length: 12 }, (_, index) => ({
        ...english,
        id: 5000 + index,
        slug: `cache-english-${index}`,
        title: `Cache English sample ${index}`,
        legacy_news_id: null,
      })),
      {
        ...english,
        id: 6000,
        slug: 'cache-guide',
        title: 'Cache guide sample',
        category: 'logistics-guides',
        legacy_news_id: null,
      },
    ])
    for (const [path, key, category, alternate, visible, later, other] of [
      ['/news', 'cat', '行业资讯', '物流干货', '缓存行业样本0', '缓存行业样本11', '缓存物流样本'],
      [
        '/en/news',
        'category',
        'industry-news',
        'logistics-guides',
        'Cache English sample 0',
        'Cache English sample 11',
        'Cache guide sample',
      ],
    ]) {
      const query = `${key}=${encodeURIComponent(category)}`
      const first = await fixture.get(`${path}?${query}`)
      expect(first.headers['x-page-cache']).toBe('MISS')
      expect(first.body).toContain(visible)
      expect(first.body).not.toContain(later)
      expect(first.body).not.toContain(other)
      const tracked = await fixture.get(`${path}?utm_source=fixture&${query}`)
      expect(tracked.headers['x-page-cache']).toBe('HIT')
      expect(tracked.body).toBe(first.body)
      const all = await fixture.get(`${path}?${query}&all=1`)
      expect(all.headers['x-page-cache']).toBe('MISS')
      expect(all.body).toContain(later)
      const reordered = await fixture.get(`${path}?all=1&${query}`)
      expect(reordered.headers['x-page-cache']).toBe('HIT')
      expect(reordered.body).toBe(all.body)
      const changed = await fixture.get(`${path}?${key}=${encodeURIComponent(alternate)}`)
      expect(changed.headers['x-page-cache']).toBe('MISS')
      expect(changed.body).toContain(other)
      expect(changed.body).not.toContain(visible)
    }
  })

  test('bypasses wrong Host, credentials, unknown parameters, contact and non-GET requests', async () => {
    expect((await fixture.get('/')).headers['x-page-cache']).toBe('MISS')
    const variants = [
      { Host: 'wrong.invalid' },
      { Origin: 'https://wrong.invalid' },
      { Cookie: 'session=fixture-only' },
      { Authorization: 'Bearer fixture-only' },
    ] as Array<Record<string, string>>
    for (const headers of variants)
      expect((await fixture.get('/', headers)).headers['x-page-cache']).toBe('BYPASS')
    for (const path of ['/?unknown=1', '/?preview=1', '/contact', '/en/contact'])
      expect((await fixture.get(path)).headers['x-page-cache']).toBe('BYPASS')
    expect((await fixture.get('/local-method-probe', {}, 'POST')).headers['x-page-cache']).toBe(
      'BYPASS'
    )
    expect((await fixture.get('/')).headers['x-page-cache']).toBe('HIT')
  })

  test('preserves successful empty CMS results and allows only unavailable failures to fall back', async () => {
    fixture.cms.setMode('empty')
    const empty = await fixture.get('/en/news')
    expect(empty.status).toBe(200)
    expect(empty.body).toContain('No published English insights yet')
    expect(empty.body).not.toContain('A live English insight')
    expect((await fixture.get('/en/news')).headers['x-page-cache']).toBe('HIT')
    fixture.cms.setMode('unavailable')
    const fallback = await fixture.get('/en/news?category=industry-news')
    expect(fallback.status).toBe(200)
    expect(fallback.body).toContain('No published English insights yet')
  })

  test('accepts canonical forwarded Host only from the trusted local proxy and rejects ambiguity', async () => {
    const host = new URL(fixture.canonical).host
    expect((await fixture.get('/', { 'X-Forwarded-Host': host })).headers['x-page-cache']).toBe(
      'BYPASS'
    )
    const trusted = await startPerformanceCacheFixture({ trustedProxy: true })
    // The build is HTTP loopback. Keep protocol consistent while exercising the
    // same authenticated proxy/header shape used by the production nginx.
    const forwarded = {
      'X-Forwarded-For': '198.51.100.42',
      'X-Forwarded-Proto': 'http',
      'X-Forwarded-Host': host,
    }
    try {
      const miss = await trusted.get('/', forwarded)
      expect(miss.status).toBe(200)
      expect(miss.headers['x-page-cache']).toBe('MISS')
      for (const encoding of ['br', 'gzip']) {
        const hit = await trusted.get('/', { ...forwarded, 'Accept-Encoding': encoding })
        expect(hit.headers['x-page-cache']).toBe('HIT')
        expect(hit.headers['content-encoding']).toBe(encoding)
        expect(hit.headers['cache-control']).toBe('public, max-age=60, s-maxage=300')
        expect(hit.headers['x-frame-options']).toBe('SAMEORIGIN')
        expect(Number(hit.headers.age)).toBeGreaterThanOrEqual(0)
        expect(hit.body).toBe(miss.body)
      }
      for (const value of ['wrong.invalid', `${host}, wrong.invalid`, [host, host]]) {
        const rejected = await trusted.get('/', { ...forwarded, 'X-Forwarded-Host': value })
        expect(rejected.headers['x-page-cache']).toBe('BYPASS')
      }
    } finally {
      await trusted.close()
    }
  })

  test('does not cache 401, 403 or malformed CMS errors and recovers once the CMS is valid', async () => {
    for (const mode of ['unauthorized', 'forbidden', 'invalid'] as const) {
      fixture.cms.setMode(mode)
      for (let attempt = 0; attempt < 2; attempt++) {
        const failed = await fixture.get('/en/news')
        expect(failed.status, mode).toBe(500)
        expect(failed.headers['x-page-cache']).not.toBe('HIT')
        expect(failed.headers['cache-control']).toBe('no-store')
      }
    }
    fixture.cms.setMode('ok')
    const recovered = await fixture.get('/en/news')
    expect(recovered.status).toBe(200)
    expect(recovered.headers['x-page-cache']).toBe('MISS')
    expect(recovered.body).toContain('A live English insight')
    expect((await fixture.get('/en/news')).headers['x-page-cache']).toBe('HIT')
  })

  test('ages fresh pages and exposes CMS failure after expiry instead of replaying stale HTML', async () => {
    const first = await fixture.get('/en/news')
    expect(first.status).toBe(200)
    await new Promise((resolve) => setTimeout(resolve, 1100))
    const aged = await fixture.get('/en/news')
    expect(aged.headers['x-page-cache']).toBe('HIT')
    expect(Number(aged.headers.age)).toBeGreaterThanOrEqual(1)
    fixture.cms.setMode('unauthorized')
    await new Promise((resolve) => setTimeout(resolve, 1100))
    const expired = await fixture.get('/en/news')
    expect(expired.status).toBe(500)
    expect(expired.headers['x-page-cache']).not.toBe('HIT')
    expect(expired.body).not.toContain('A live English insight')
  })
})
