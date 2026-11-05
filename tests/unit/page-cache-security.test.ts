import { afterEach, describe, expect, it } from 'vitest'
import { createServer, get, type OutgoingHttpHeaders, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { createRequire } from 'node:module'
import { createPageCache } from '../../server/page-cache.mjs'
import { createPublicHtmlCachePolicy } from '../../server/public-html-cache.mjs'

const express = createRequire(import.meta.url)('express')
let server: Server
afterEach(async () => {
  server?.closeAllConnections()
  if (server) await new Promise<void>((done) => server.close(() => done()))
})
async function fixture(handler: (req: any, res: any) => void, trustedProxy?: boolean) {
  server = createServer()
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
  const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  const app = express()
  app.use(createPublicHtmlCachePolicy())
  app.use((req: any, res: any, next: any) => {
    res.locals.requesterTrustedProxy = trustedProxy
    res.locals.requestProtocol = trustedProxy === undefined ? req.protocol : 'https'
    next()
  })
  const cache = createPageCache({
    origin: trustedProxy === undefined ? origin : 'https://56xyy.com',
    env: {},
  })
  app.use(cache)
  app.use(handler)
  server.on('request', app)
  return { origin, cache }
}

function rawCacheState(origin: string, headers: OutgoingHttpHeaders) {
  return new Promise<string | undefined>((resolve, reject) => {
    get(origin, { headers }, (response) => {
      response.resume()
      response.on('end', () => resolve(response.headers['x-page-cache'] as string))
      response.on('error', reject)
    }).on('error', reject)
  })
}

describe('page cache privacy and variant isolation', () => {
  it('never reuses an anonymous entry for credentials, conditional, private or unsafe requests', async () => {
    let renders = 0
    const { origin } = await fixture((_req, res) => res.type('html').send(String(++renders)))
    expect(await (await fetch(origin)).text()).toBe('1')
    const variants: RequestInit[] = [
      { headers: { Cookie: 'session=private' } },
      { headers: { Authorization: 'Bearer private' } },
      { headers: { Range: 'bytes=0-2' } },
      { headers: { 'If-None-Match': 'abc' } },
      { headers: { 'Cache-Control': 'no-cache' } },
      { method: 'POST' },
      { method: 'HEAD' },
    ]
    for (const init of variants) {
      const response = await fetch(origin, init)
      expect(response.headers.get('x-page-cache')).toBe('BYPASS')
      await response.text()
    }
    expect(renders).toBe(8)
    expect(await (await fetch(origin)).text()).toBe('1')
    for (const path of [
      '/api/test',
      '/admin',
      '/preview/a',
      '/healthz',
      '/version',
      '/contact',
      '/en/contact',
    ]) {
      const response = await fetch(`${origin}${path}`)
      expect(response.headers.get('x-page-cache')).toBe('BYPASS')
    }
  })

  it('preserves news category/all keys, ignores audited UTM and bypasses unknown or duplicate parameters', async () => {
    let renders = 0
    const { origin } = await fixture((req, res) =>
      res
        .type('html')
        .send(`${++renders}:${req.query.cat || req.query.category || ''}:${req.query.all || ''}`)
    )
    expect(await (await fetch(`${origin}/news?cat=a`)).text()).toBe('1:a:')
    expect(await (await fetch(`${origin}/news?utm_source=x&cat=a`)).text()).toBe('1:a:')
    expect(await (await fetch(`${origin}/news?cat=b`)).text()).toBe('2:b:')
    expect(await (await fetch(`${origin}/news?cat=a&all=1`)).text()).toBe('3:a:1')
    expect(await (await fetch(`${origin}/en/news?category=a`)).text()).toBe('4:a:')
    for (const path of ['/news?secret=x', '/news?cat=a&cat=b', '/?cat=a', '/?preview=1']) {
      expect((await fetch(`${origin}${path}`)).headers.get('x-page-cache')).toBe('BYPASS')
    }
  })

  it('cannot poison a canonical entry through Host, Origin or forwarded host/protocol', async () => {
    let renders = 0
    const { origin } = await fixture((req, res) =>
      res.type('html').send(`${++renders}:${req.headers.host}`)
    )
    for (const headers of [
      { Host: 'attacker.invalid' },
      { Origin: 'https://attacker.invalid' },
      { 'X-Forwarded-Host': 'attacker.invalid' },
      { 'X-Forwarded-Proto': 'https' },
      { Forwarded: 'host=attacker.invalid' },
    ]) {
      const cacheState = await rawCacheState(origin, headers)
      expect(cacheState).toBe('BYPASS')
    }
    const first = await fetch(origin)
    const body = await first.text()
    expect(first.headers.get('x-page-cache')).toBe('MISS')
    expect(await (await fetch(origin)).text()).toBe(body)
    expect(renders).toBe(6)
  })

  it('hits behind the trusted production nginx Host/XFP/XFH combination', async () => {
    let renders = 0
    const { origin } = await fixture((_req, res) => res.type('html').send(String(++renders)), true)
    const headers = {
      Host: '56xyy.com',
      'X-Forwarded-Proto': 'https',
      'X-Forwarded-Host': '56xyy.com',
    }
    expect(await rawCacheState(origin, headers)).toBe('MISS')
    expect(await rawCacheState(origin, headers)).toBe('HIT')
    expect(renders).toBe(1)
  })

  it.each([
    ['mismatched', true, 'attacker.invalid'],
    ['comma-separated', true, '56xyy.com, 56xyy.com'],
    ['duplicate raw fields', true, ['56xyy.com', '56xyy.com']],
    ['untrusted identical', false, '56xyy.com'],
  ] as const)('bypasses %s forwarded host', async (_name, trusted, forwardedHost) => {
    let renders = 0
    const { origin, cache } = await fixture(
      (_req, res) => res.type('html').send(String(++renders)),
      trusted
    )
    const headers = {
      Host: '56xyy.com',
      'X-Forwarded-Proto': 'https',
      'X-Forwarded-Host': typeof forwardedHost === 'string' ? forwardedHost : [...forwardedHost],
    }
    expect(await rawCacheState(origin, headers)).toBe('BYPASS')
    expect(await rawCacheState(origin, headers)).toBe('BYPASS')
    expect(renders).toBe(2)
    expect(cache.stats().entries).toBe(0)
  })

  it.each(['cookie', 'private', 'no-store', 'no-cache', 'vary', 'error', 'json'])(
    'does not cache %s responses',
    async (kind) => {
      let renders = 0
      const { origin, cache } = await fixture((_req, res) => {
        renders++
        res.type(kind === 'json' ? 'json' : 'html')
        if (kind === 'cookie')
          res.writeHead(200, ['Content-Type', 'text/html', 'Set-Cookie', 'session=secret'])
        if (['private', 'no-store', 'no-cache'].includes(kind))
          res.set('Cache-Control', `${kind}, max-age=60`)
        if (kind === 'vary') res.set('Vary', 'Accept-Language')
        if (kind === 'error') res.status(503)
        res.end(String(renders))
      })
      expect(await (await fetch(origin)).text()).toBe('1')
      expect(await (await fetch(origin)).text()).toBe('2')
      expect(cache.stats()).toMatchObject({ entries: 0, inflightBytes: 0, inflight: 0 })
    }
  )

  it('releases waiters to independent rendering instead of replaying a private result', async () => {
    let renders = 0
    let release: () => void = () => {}
    const ready = new Promise<void>((done) => {
      release = done
    })
    const { origin, cache } = await fixture(async (_req, res) => {
      const id = ++renders
      await ready
      res.set('Set-Cookie', `session=${id}`).type('html').send(`private ${id}`)
    })
    const requests = [fetch(origin), fetch(origin)]
    await expect.poll(() => cache.stats().waiters).toBe(1)
    release()
    const responses = await Promise.all(requests)
    expect((await Promise.all(responses.map((response) => response.text()))).sort()).toEqual([
      'private 1',
      'private 2',
    ])
    expect(renders).toBe(2)
    expect(cache.stats().entries).toBe(0)
  })
})
