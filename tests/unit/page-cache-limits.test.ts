import { afterEach, describe, expect, it } from 'vitest'
import { createServer, get, type Server } from 'node:http'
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
async function fixture(handler: (req: any, res: any) => void, env = {}) {
  server = createServer()
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
  const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  const app = express()
  app.use(createPublicHtmlCachePolicy())
  const cache = createPageCache({ origin, env })
  app.use(cache)
  app.use(handler)
  server.on('request', app)
  return { origin, cache }
}

describe('page cache HTTP resource limits', () => {
  it('ignores empty chunks and bounds tiny-chunk metadata without truncating responses', async () => {
    const renders = { empty: 0, tiny: 0 }
    const { origin, cache } = await fixture((req, res) => {
      const kind = req.path === '/tiny' ? 'tiny' : 'empty'
      renders[kind]++
      res.type('html')
      for (let index = 0; index < 600; index++) res.write(kind === 'tiny' ? 'a' : '')
      res.end('done')
    })
    for (let attempt = 0; attempt < 2; attempt++) {
      expect(await (await fetch(`${origin}/tiny`)).text()).toBe('a'.repeat(600) + 'done')
      expect(await (await fetch(`${origin}/empty`)).text()).toBe('done')
    }
    expect(renders).toEqual({ tiny: 2, empty: 1 })
    expect(cache.stats()).toMatchObject({ entries: 1, inflightBytes: 0, payloadBytes: 4 })
  })

  it('streams an oversized page intact without retaining any payload', async () => {
    let renders = 0
    const body = 'large page '.repeat(300)
    const { origin, cache } = await fixture(
      (_req, res) => {
        renders++
        res.type('html').send(body)
      },
      { PAGE_CACHE_MAX_MB: '1', PAGE_CACHE_MAX_ENTRY_KB: '1' }
    )
    expect(await (await fetch(origin)).text()).toBe(body)
    expect(await (await fetch(origin)).text()).toBe(body)
    expect(renders).toBe(2)
    expect(cache.stats()).toMatchObject({ entries: 0, inflight: 0, payloadBytes: 0 })
  })

  it('limits concurrent keys and waiters; surplus requests render independently', async () => {
    let renders = 0
    let release: () => void = () => {}
    const ready = new Promise<void>((done) => {
      release = done
    })
    const { origin, cache } = await fixture(
      async (_req, res) => {
        const id = ++renders
        if (id === 1) await ready
        res.type('html').send(`render ${id}`)
      },
      { PAGE_CACHE_MAX_INFLIGHT: '1', PAGE_CACHE_MAX_WAITERS: '1' }
    )
    const first = fetch(origin)
    await expect.poll(() => cache.stats().inflight).toBe(1)
    const waiter = fetch(origin)
    await expect.poll(() => cache.stats().waiters).toBe(1)
    const surplus = await fetch(origin)
    expect(surplus.headers.get('x-page-cache')).toBe('BYPASS')
    expect(await surplus.text()).toBe('render 2')
    const other = await fetch(`${origin}/other`)
    expect(other.headers.get('x-page-cache')).toBe('BYPASS')
    expect(await other.text()).toBe('render 3')
    release()
    expect(await (await first).text()).toBe('render 1')
    expect(await (await waiter).text()).toBe('render 1')
    expect(cache.stats()).toMatchObject({ entries: 1, inflight: 0, waiters: 0 })
  })

  it('discards an aborted stream and frees its capture before the next request', async () => {
    let renders = 0
    const { origin, cache } = await fixture((_req, res) => {
      renders++
      res.type('html')
      if (renders === 1) res.write('incomplete')
      else res.end('complete')
    })
    await new Promise<void>((resolve, reject) => {
      get(origin, (response) => {
        response.once('data', () => {
          response.destroy()
          resolve()
        })
        response.on('error', () => {})
      }).on('error', reject)
    })
    await expect.poll(() => cache.stats().inflight).toBe(0)
    expect(cache.stats()).toMatchObject({ entries: 0, payloadBytes: 0 })
    const response = await fetch(origin)
    expect(response.headers.get('x-page-cache')).toBe('MISS')
    expect(await response.text()).toBe('complete')
    expect(renders).toBe(2)
  })

  it('removes a disconnected waiter without cancelling the active renderer', async () => {
    let release: () => void = () => {}
    const ready = new Promise<void>((done) => {
      release = done
    })
    const { origin, cache } = await fixture(async (_req, res) => {
      await ready
      res.type('html').send('complete')
    })
    const first = fetch(origin)
    await expect.poll(() => cache.stats().inflight).toBe(1)
    const waiter = get(origin)
    waiter.on('error', () => {})
    await expect.poll(() => cache.stats().waiters).toBe(1)
    waiter.destroy()
    await expect.poll(() => cache.stats().waiters).toBe(0)
    expect(cache.stats().inflight).toBe(1)
    release()
    expect(await (await first).text()).toBe('complete')
    expect(cache.stats()).toMatchObject({ entries: 1, inflight: 0 })
  })
})
