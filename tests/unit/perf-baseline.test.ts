import { afterEach, describe, expect, it } from 'vitest'
import { createServer, type RequestListener, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseOptions } from '../../scripts/perf-baseline.mjs'
import { targetUrl, validateOrigin } from '../../scripts/lib/perf-http.mjs'
import { discoverPages, parseSitemap } from '../../scripts/lib/perf-sitemap.mjs'
import { runBaseline, writeReport } from '../../scripts/lib/perf-report.mjs'

const servers: Server[] = []
const directories: string[] = []
afterEach(async () => {
  await Promise.all(
    servers.splice(0).map(
      (server) =>
        new Promise<void>((resolve) => {
          server.closeAllConnections()
          server.close(() => resolve())
        })
    )
  )
  await Promise.all(directories.splice(0).map((directory) => rm(directory, { recursive: true })))
})

async function fixture(handler: RequestListener) {
  const server = createServer(handler)
  servers.push(server)
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`
}

describe('performance baseline boundaries', () => {
  it('requires explicit public probing and rejects historical or credentialed origins', () => {
    expect(validateOrigin('http://127.0.0.1:4321')).toBe('http://127.0.0.1:4321')
    expect(() => validateOrigin('https://56xyy.com')).toThrow('loopback')
    expect(validateOrigin('https://56xyy.com', true)).toBe('https://56xyy.com')
    for (const origin of [
      'http://47.82.105.103',
      'https://wz.tomatopia.top',
      'https://WZ.tomatopia.top.',
      'https://user:secret@56xyy.com',
    ]) {
      expect(() => validateOrigin(origin, true)).toThrow()
    }
  })

  it('remaps only an explicit sitemap origin and preserves page parameters', () => {
    const local = 'http://127.0.0.1:4321'
    expect(targetUrl('https://56xyy.com/news?cat=industry&all=1', local, 'https://56xyy.com')).toBe(
      `${local}/news?cat=industry&all=1`
    )
    expect(() => targetUrl('https://other.test/about', local, 'https://56xyy.com')).toThrow(
      'Cross-origin'
    )
    for (const path of [
      '/api/contact',
      '/cms/assets/1',
      '/preview',
      '/about?token=secret',
      '/recorder.js',
    ]) {
      expect(() => targetUrl(path, local)).toThrow('refused')
    }
  })

  it('validates options without treating source-origin remapping as network permission', () => {
    const options = parseOptions([
      '--origin',
      'http://127.0.0.1:4321',
      '--output',
      '/tmp/report',
      '--sitemap-origin',
      'https://56xyy.com',
      '--path',
      '/',
      '--path',
      '/about',
    ])
    expect(options).toMatchObject({ repeats: 3, concurrency: 1, paths: ['/', '/about'] })
    expect(() =>
      parseOptions(['--origin', 'https://56xyy.com', '--output', '/tmp/report'])
    ).toThrow()
    expect(() =>
      parseOptions([
        '--origin',
        'http://127.0.0.1:1',
        '--output',
        '/tmp/report',
        '--concurrency',
        '5',
      ])
    ).toThrow('concurrency')
  })

  it('rejects a double-slash pathname rather than reinterpreting it as a host', () => {
    const origin = 'http://127.0.0.1:4410'
    expect(() => targetUrl(`${origin}//outside.invalid/`, origin)).toThrow('Ambiguous')
  })

  it('does not reinterpret normalized backslashes as a new host', () => {
    const origin = 'http://127.0.0.1:4410'
    expect(() =>
      targetUrl(String.raw`https://56xyy.com/\outside.invalid/`, origin, 'https://56xyy.com')
    ).toThrow('Ambiguous')
  })

  it('rejects duplicate and encoded separators that could conceal private paths', () => {
    const origin = 'http://127.0.0.1:4410'
    for (const path of [
      '//api/contact',
      '/%2fapi/contact',
      '/%5capi/contact',
      '/%252fapi/contact',
    ]) {
      expect(() => targetUrl(`${origin}${path}`, origin)).toThrow('Ambiguous')
    }
    expect(() =>
      targetUrl('https://wz.tomatopia.top./', origin, 'https://wz.tomatopia.top.')
    ).toThrow('Cross-origin')
  })
})

describe('performance sitemap and reporting', () => {
  it('handles XML entities and refuses empty or declaration-bearing documents', () => {
    expect(
      parseSitemap('<urlset><url><loc>https://example.test/news?a=1&amp;b=2</loc></url></urlset>')
    ).toEqual({ index: false, locations: ['https://example.test/news?a=1&b=2'] })
    expect(() => parseSitemap('<urlset></urlset>')).toThrow('usable')
    expect(() => parseSitemap('<!DOCTYPE urlset><urlset><loc>/</loc></urlset>')).toThrow(
      'declarations'
    )
    expect(() => parseSitemap('<html>not a sitemap</html>')).toThrow('Invalid')
  })

  it('recurses indexes, deduplicates cycles and never fetches the sitemap source origin', async () => {
    const requests: string[] = []
    const origin = await fixture((request, response) => {
      requests.push(request.url!)
      response.setHeader('Content-Type', 'application/xml')
      response.end(
        request.url === '/sitemap.xml'
          ? '<sitemapindex><sitemap><loc>https://56xyy.com/child.xml</loc></sitemap><sitemap><loc>https://56xyy.com/sitemap.xml</loc></sitemap></sitemapindex>'
          : '<urlset><url><loc>https://56xyy.com/</loc></url><url><loc>https://56xyy.com/about</loc></url><url><loc>https://56xyy.com/about</loc></url></urlset>'
      )
    })
    expect(await discoverPages({ origin, sitemapOrigin: 'https://56xyy.com' })).toEqual([
      `${origin}/`,
      `${origin}/about`,
    ])
    expect(requests).toEqual(['/sitemap.xml', '/child.xml'])
  })

  it('records first and warm GET results, bytes, cache states and failures in JSON and CSV', async () => {
    const calls: Record<string, number> = {}
    const origin = await fixture((request, response) => {
      expect(request.method).toBe('GET')
      expect(request.headers.cookie).toBeUndefined()
      const path = request.url!
      calls[path] = (calls[path] || 0) + 1
      response.statusCode = path === '/failure' ? 503 : 200
      response.setHeader('Content-Type', 'text/html; charset=utf-8')
      response.setHeader('X-Page-Cache', calls[path] === 1 ? 'MISS' : 'HIT')
      response.end('<p>中文</p>')
    })
    const report = await runBaseline({ origin, paths: ['/', '/failure'], concurrency: 2 })
    expect(calls).toEqual({ '/': 3, '/failure': 3 })
    expect(report.summary.first.samples).toBe(2)
    expect(report.summary.warm.samples).toBe(4)
    expect(report.summary.all.failed).toBe(3)
    expect(report.samples[0]).toMatchObject({
      status: 200,
      phase: 'first',
      htmlBytes: 13,
      pageCache: 'MISS',
    })
    expect(report.samples[1]).toMatchObject({ phase: 'warm', pageCache: 'HIT' })
    expect(report.samples[3].error).toContain('HTTP 503')
    expect(report.samples.every((sample) => sample.totalMs >= sample.ttfbMs)).toBe(true)
    const directory = await mkdtemp(join(tmpdir(), 'xyy-perf-test-'))
    directories.push(directory)
    await writeReport(report, directory)
    expect(
      JSON.parse(await readFile(join(directory, 'report.json'), 'utf8')).summary.pageCount
    ).toBe(2)
    expect((await readFile(join(directory, 'samples.csv'), 'utf8')).split('\n')).toHaveLength(8)
  })

  it('preserves discovery failure as failed report evidence instead of an empty success', async () => {
    const origin = await fixture((_request, response) =>
      response.end('<urlset><loc>https://other.test/</loc></urlset>')
    )
    const report = await runBaseline({ origin })
    expect(report.errors).toHaveLength(1)
    expect(report.errors[0]).toContain('Cross-origin')
    expect(report.samples).toEqual([])
  })
})
