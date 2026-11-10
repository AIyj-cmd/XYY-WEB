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
      expect(first).toMatchObject({ status: 200, headers: { 'x-page-cache': 'MISS' } })
      for (const encoding of ['identity', 'br', 'gzip']) {
        const hit = await fixture.get(path, { 'Accept-Encoding': encoding })
        expect(hit).toMatchObject({ status: 200, headers: { 'x-page-cache': 'HIT' } })
        expect(hit.headers['content-encoding']).toBe(encoding === 'identity' ? undefined : encoding)
        expect(hit.body).toBe(first.body)
        expect(hit.headers['x-frame-options']).toBe('SAMEORIGIN')
        expect(hit.headers['cache-control']).toBe('public, max-age=60, s-maxage=300')
        expect(Number(hit.headers.age)).toBeGreaterThanOrEqual(0)
      }
    }
  })
  test('keeps legacy category redirects uncached and isolates canonical category cache keys', async () => {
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
    for (const [path, visible, later, other] of [
      ['/news', '缓存行业样本0', '缓存行业样本11', '缓存物流样本'],
      ['/en/news', 'Cache English sample 0', 'Cache English sample 11', 'Cache guide sample'],
    ]) {
      const first = await fixture.get(`${path}?all=1`)
      expect(first).toMatchObject({ status: 200, headers: { 'x-page-cache': 'MISS' } })
      expect(first.body).toContain(visible)
      expect(first.body).toContain(later)
      expect(first.body).toContain(other)
      const tracked = await fixture.get(`${path}?utm_source=fixture&all=1`)
      expect(tracked.headers['x-page-cache']).toBe('HIT')
      expect(tracked.body).toBe(first.body)
    }
    for (const [path, visible, later, other] of [
      ['/news/category/industry-news', '缓存行业样本0', '缓存行业样本11', '缓存物流样本'],
      [
        '/en/news/category/industry-news',
        'Cache English sample 0',
        'Cache English sample 11',
        'Cache guide sample',
      ],
    ]) {
      const first = await fixture.get(path)
      expect(first.status).toBe(200)
      expect(first.headers['x-page-cache']).toBe('MISS')
      expect(first.body).toContain(visible)
      expect(first.body).not.toContain(later)
      expect(first.body).not.toContain(other)
      const tracked = await fixture.get(`${path}?utm_source=fixture`)
      expect(tracked.headers['x-page-cache']).toBe('HIT')
      expect(tracked.body).toBe(first.body)
      const all = await fixture.get(`${path}?all=1`)
      expect(all).toMatchObject({ status: 200, headers: { 'x-page-cache': 'BYPASS' } })
      expect([all.body.includes(later), all.body.includes(other)]).toEqual([true, false])
    }
    const chineseLogistics = await fixture.get('/news/category/logistics-guides')
    expect(chineseLogistics).toMatchObject({ status: 200, headers: { 'x-page-cache': 'MISS' } })
    expect(chineseLogistics.body).toContain('缓存物流样本')
    expect(chineseLogistics.body).not.toContain('缓存行业样本0')
    for (const [path, location] of Object.entries({
      '/news?cat=%E8%A1%8C%E4%B8%9A%E8%B5%84%E8%AE%AF&all=1': '/news/category/industry-news?all=1',
      '/en/news?category=industry-news&all=1': '/en/news/category/industry-news?all=1',
    })) {
      for (let attempt = 0; attempt < 2; attempt++) {
        const response = await fixture.get(path)
        expect(response).toMatchObject({
          status: 301,
          headers: { location, 'cache-control': 'no-store' },
        })
        expect(response.headers['x-page-cache']).not.toBe('HIT')
      }
    }
    const oldEnglishLogistics = await fixture.get('/en/news?category=logistics-guides')
    expect(oldEnglishLogistics).toMatchObject({ status: 200, headers: { 'x-page-cache': 'MISS' } })
    expect(oldEnglishLogistics.body).toContain('Cache guide sample')
    expect(oldEnglishLogistics.body).not.toContain('Cache English sample 0')
    const trackedLogistics = await fixture.get(
      '/en/news?utm_source=fixture&category=logistics-guides'
    )
    expect(trackedLogistics.headers['x-page-cache']).toBe('HIT')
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
    const legacyIndustry = await fixture.get('/en/news?category=industry-news')
    expect(legacyIndustry).toMatchObject({
      status: 301,
      headers: { location: '/en/news/category/industry-news' },
    })
    const emptyCategory = await fixture.get('/en/news/category/industry-news')
    expect(emptyCategory.status).toBe(404)
    expect(emptyCategory.body).toContain('noindex')
    const fallback = await fixture.get('/en/news?all=1')
    expect(fallback).toMatchObject({ status: 200, headers: { 'x-page-cache': 'MISS' } })
    expect(fallback.body).toContain('No published English insights yet')
  })
  test('accepts canonical forwarded Host only from the trusted local proxy and rejects ambiguity', async () => {
    const host = new URL(fixture.canonical).host
    const untrusted = await fixture.get('/', { 'X-Forwarded-Host': host })
    expect(untrusted.headers['x-page-cache']).toBe('BYPASS')
    const trusted = await startPerformanceCacheFixture({ trustedProxy: true })
    const forwarded = {
      'X-Forwarded-For': '198.51.100.42',
      'X-Forwarded-Proto': 'http',
      'X-Forwarded-Host': host,
    }
    try {
      const miss = await trusted.get('/', forwarded)
      expect(miss).toMatchObject({ status: 200, headers: { 'x-page-cache': 'MISS' } })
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
        expect(failed).toMatchObject({ status: 500, headers: { 'cache-control': 'no-store' } })
        expect(failed.headers['x-page-cache']).not.toBe('HIT')
      }
    }
    fixture.cms.setMode('ok')
    const recovered = await fixture.get('/en/news')
    expect(recovered).toMatchObject({ status: 200, headers: { 'x-page-cache': 'MISS' } })
    expect(recovered.body).toContain('A live English insight')
    expect((await fixture.get('/en/news')).headers['x-page-cache']).toBe('HIT')
  })
  test('ages fresh pages and exposes CMS failure after expiry instead of replaying stale HTML', async () => {
    expect((await fixture.get('/en/news')).status).toBe(200)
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
