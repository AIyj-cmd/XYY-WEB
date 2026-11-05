import { afterEach, describe, expect, it } from 'vitest'
import { createServer, get, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { createRequire } from 'node:module'
import { brotliDecompressSync, gunzipSync } from 'node:zlib'
import { createPageCache } from '../../server/page-cache.mjs'
import { createPublicHtmlCachePolicy } from '../../server/public-html-cache.mjs'
import { pageCacheOptions } from '../../server/page-cache-policy.mjs'

const express = createRequire(import.meta.url)('express')
const compression = createRequire(import.meta.url)('compression')
let server: Server
afterEach(async () => {
  server?.closeAllConnections()
  if (server) await new Promise<void>((done) => server.close(() => done()))
})

async function fixture(handler: (req: any, res: any) => void, env = {}) {
  server = createServer()
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
  const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  let clock = 100_000
  const app = express()
  app.use(createPublicHtmlCachePolicy())
  app.use((_req: any, res: any, next: any) => {
    res.set('X-Frame-Options', 'SAMEORIGIN')
    next()
  })
  app.use(compression({ threshold: 512 }))
  const cache = createPageCache({ origin, env, now: () => clock })
  app.use(cache)
  app.use(handler)
  server.on('request', app)
  return {
    origin,
    cache,
    advance: (ms: number) => {
      clock += ms
    },
  }
}

function rawGet(url: string, encoding: string) {
  return new Promise<{ headers: Record<string, any>; body: Buffer }>((resolve, reject) => {
    get(url, { headers: { 'Accept-Encoding': encoding } }, (response) => {
      const chunks: Buffer[] = []
      response.on('data', (chunk) => chunks.push(chunk))
      response.on('end', () => resolve({ headers: response.headers, body: Buffer.concat(chunks) }))
      response.on('error', reject)
    }).on('error', reject)
  })
}

describe('page cache HTTP behavior', () => {
  it('stores only finished HTML, hits, ages and synchronously refreshes expired entries', async () => {
    let renders = 0
    const { origin, cache, advance } = await fixture((_req, res) =>
      res.type('html').send(`page ${++renders}`)
    )
    const first = await fetch(origin)
    expect(await first.text()).toBe('page 1')
    expect(first.headers.get('x-page-cache')).toBe('MISS')
    advance(2_000)
    const hit = await fetch(origin)
    expect(await hit.text()).toBe('page 1')
    expect(hit.headers.get('x-page-cache')).toBe('HIT')
    expect(hit.headers.get('age')).toBe('2')
    expect(hit.headers.get('x-frame-options')).toBe('SAMEORIGIN')
    advance(58_000)
    const expired = await fetch(origin)
    expect(await expired.text()).toBe('page 2')
    expect(expired.headers.get('x-page-cache')).toBe('MISS')
    expect(cache.stats()).toMatchObject({ entries: 1, inflight: 0, waiters: 0, inflightBytes: 0 })
  })

  it('uses one renderer for concurrent misses and replays the completed public response', async () => {
    let renders = 0
    let release: () => void = () => {}
    const ready = new Promise<void>((done) => {
      release = done
    })
    const { origin, cache } = await fixture(async (_req, res) => {
      renders++
      await ready
      res.type('html').send('shared public content')
    })
    const requests = Array.from({ length: 4 }, () => fetch(origin))
    await expect.poll(() => cache.stats().waiters).toBe(3)
    release()
    const responses = await Promise.all(requests)
    expect(await Promise.all(responses.map((response) => response.text()))).toEqual(
      Array(4).fill('shared public content')
    )
    expect(renders).toBe(1)
    expect(responses.map((response) => response.headers.get('x-page-cache')).sort()).toEqual([
      'HIT',
      'HIT',
      'HIT',
      'MISS',
    ])
  })

  it('returns a refresh failure after expiry instead of hiding it with stale HTML', async () => {
    let renders = 0
    const { origin, cache, advance } = await fixture((_req, res) => {
      renders++
      res
        .status(renders === 2 ? 500 : 200)
        .type('html')
        .send(`response ${renders}`)
    })
    expect(await (await fetch(origin)).text()).toBe('response 1')
    advance(60_000)
    const failed = await fetch(origin)
    expect(failed.status).toBe(500)
    expect(await failed.text()).toBe('response 2')
    expect(cache.stats().entries).toBe(0)
    expect(await (await fetch(origin)).text()).toBe('response 3')
  })

  it('stores plain chunks and negotiates br, gzip and identity on every hit', async () => {
    let renders = 0
    const html = '<main>' + '汉字性能'.repeat(500) + '</main>'
    const { origin } = await fixture((_req, res) => {
      renders++
      res.type('html').send(html)
    })
    for (const encoding of ['br', 'gzip', 'identity']) {
      const response = await rawGet(origin, encoding)
      const decoded =
        encoding === 'br'
          ? brotliDecompressSync(response.body)
          : encoding === 'gzip'
            ? gunzipSync(response.body)
            : response.body
      expect(decoded.toString()).toBe(html)
      expect(response.headers['x-page-cache']).toBe(encoding === 'br' ? 'MISS' : 'HIT')
      expect(response.headers.vary).toBe('Accept-Encoding')
      if (encoding === 'identity') {
        expect(response.headers['content-encoding']).toBeUndefined()
        expect(Number(response.headers['content-length'])).toBe(Buffer.byteLength(html))
      } else expect(response.headers['content-length']).toBeUndefined()
    }
    expect(renders).toBe(1)
  })

  it('uses final writeHead policy rather than the initial no-store header', async () => {
    let renders = 0
    const { origin } = await fixture((_req, res) => {
      renders++
      res.writeHead(200, 'OK', { 'Content-Type': 'text/html', 'Cache-Control': 'max-age=99' })
      res.write('first')
      res.end('second')
    })
    expect(await (await fetch(origin)).text()).toBe('firstsecond')
    const hit = await fetch(origin)
    expect(await hit.text()).toBe('firstsecond')
    expect(hit.headers.get('x-page-cache')).toBe('HIT')
    expect(hit.headers.get('cache-control')).toBe('public, max-age=60, s-maxage=300')
    expect(renders).toBe(1)
  })

  it('supports an explicit off switch and fails fast for invalid configuration', async () => {
    let renders = 0
    const { origin } = await fixture((_req, res) => res.type('html').send(String(++renders)), {
      PAGE_CACHE_ENABLED: 'false',
    })
    for (let i = 1; i <= 2; i++) {
      const response = await fetch(origin)
      expect(await response.text()).toBe(String(i))
      expect(response.headers.get('x-page-cache')).toBe('BYPASS')
    }
    expect(() => pageCacheOptions({ PAGE_CACHE_TTL_SECONDS: '0' })).toThrow()
    expect(() => pageCacheOptions({ PAGE_CACHE_ENABLED: 'yes' })).toThrow()
    expect(() =>
      pageCacheOptions({ PAGE_CACHE_MAX_MB: '1', PAGE_CACHE_MAX_ENTRY_KB: '2048' })
    ).toThrow()
  })
})
