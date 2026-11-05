import { afterEach, describe, expect, it } from 'vitest'
import { createServer, type RequestListener, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { gzipSync } from 'node:zlib'
import { measureUrl } from '../../scripts/lib/perf-http.mjs'

let server: Server
afterEach(async () => {
  if (!server) return
  server.closeAllConnections()
  await new Promise<void>((resolve) => server.close(() => resolve()))
})

async function fixture(handler: RequestListener) {
  server = createServer(handler)
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`
}

describe('performance HTTP measurement', () => {
  it('distinguishes encoded transfer bytes from decoded HTML bytes', async () => {
    const body = '<html>' + '页面内容'.repeat(200) + '</html>'
    const encoded = gzipSync(body)
    const origin = await fixture((_request, response) => {
      response.setHeader('Content-Type', 'text/html')
      response.setHeader('Content-Encoding', 'gzip')
      response.end(encoded)
    })
    const sample = await measureUrl(origin, { encoding: 'gzip' })
    expect(sample.error).toBeNull()
    expect(sample.encodedBytes).toBe(encoded.length)
    expect(sample.decodedBytes).toBe(Buffer.byteLength(body))
    expect(sample.htmlBytes).toBe(sample.decodedBytes)
    expect(sample.body).toBe(body)
  })

  it('does not follow even a same-origin redirect', async () => {
    const requests: string[] = []
    const origin = await fixture((request, response) => {
      requests.push(request.url!)
      response.writeHead(302, { Location: '/other' })
      response.end()
    })
    const sample = await measureUrl(origin)
    expect(sample.status).toBe(302)
    expect(sample.error).toContain('redirects are not followed')
    expect(requests).toEqual(['/'])
  })

  it('times out a response that never finishes and retains observed headers', async () => {
    const origin = await fixture((_request, response) => {
      response.writeHead(200, { 'Content-Type': 'text/html' })
      response.write('<html>')
    })
    const sample = await measureUrl(origin, { timeoutMs: 30 })
    expect(sample.status).toBe(200)
    expect(sample.error).toContain('timeout')
    expect(sample.encodedBytes).toBeGreaterThan(0)
    expect(sample.decodedBytes).toBeNull()
  })

  it('rejects oversized and truncated bodies without reporting success', async () => {
    const origin = await fixture((request, response) => {
      if (request.url === '/large') response.end('x'.repeat(2_000))
      else {
        response.writeHead(200, { 'Content-Length': '500' })
        response.write('short')
        setTimeout(() => response.destroy(), 5)
      }
    })
    expect((await measureUrl(`${origin}/large`, { maxBytes: 100 })).error).toContain('byte limit')
    expect((await measureUrl(`${origin}/short`)).error).toBeTruthy()
  })
})
