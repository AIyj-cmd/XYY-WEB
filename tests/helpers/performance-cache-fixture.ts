import { readFile } from 'node:fs/promises'
import { request } from 'node:http'
import { brotliDecompressSync, gunzipSync } from 'node:zlib'
import { startEnglishNewsFixtureApp } from './english-news-fixture-app'
import { startPerformanceCacheCms } from './performance-cache-cms'

export async function startPerformanceCacheFixture(options: { trustedProxy?: boolean } = {}) {
  const manifest = JSON.parse(await readFile('dist/server/public-site-origin.json', 'utf8'))
  const canonical = new URL(manifest.origin)
  if (canonical.protocol !== 'http:' || canonical.hostname !== '127.0.0.1')
    throw new Error('performance cache fixture requires a loopback HTTP build')
  const cms = await startPerformanceCacheCms()
  const previous = process.env.PAGE_CACHE_TTL_SECONDS
  const previousProxy = process.env.TRUSTED_PROXY_CIDRS
  process.env.PAGE_CACHE_TTL_SECONDS = '2'
  process.env.TRUSTED_PROXY_CIDRS = options.trustedProxy ? '127.0.0.1/32,::1/128' : ''
  let app: Awaited<ReturnType<typeof startEnglishNewsFixtureApp>>
  try {
    app = await startEnglishNewsFixtureApp(cms.url)
  } catch (error) {
    await cms.close()
    throw error
  } finally {
    if (previous === undefined) delete process.env.PAGE_CACHE_TTL_SECONDS
    else process.env.PAGE_CACHE_TTL_SECONDS = previous
    if (previousProxy === undefined) delete process.env.TRUSTED_PROXY_CIDRS
    else process.env.TRUSTED_PROXY_CIDRS = previousProxy
  }
  const fixture = {
    cms,
    app,
    chineseRecords: cms.chineseRecords,
    englishRecords: cms.englishRecords,
  }
  const get = (
    path: string,
    headers: Record<string, string | string[]> = {},
    method = 'GET'
  ): Promise<{ status: number; headers: Record<string, string | undefined>; body: string }> =>
    new Promise((resolve, reject) => {
      const target = new URL(path, fixture.app.url)
      if (target.origin !== fixture.app.url) throw new Error('fixture request escaped loopback')
      const call = request(
        target,
        { method, headers: { Host: canonical.host, 'Accept-Encoding': 'identity', ...headers } },
        (response) => {
          const chunks: Buffer[] = []
          response.on('data', (chunk) => chunks.push(chunk))
          response.on('error', reject)
          response.on('end', () => {
            try {
              const encoded = Buffer.concat(chunks)
              const encoding = response.headers['content-encoding']
              const body =
                encoding === 'br'
                  ? brotliDecompressSync(encoded)
                  : encoding === 'gzip'
                    ? gunzipSync(encoded)
                    : encoded
              resolve({
                status: response.statusCode ?? 0,
                headers: response.headers as Record<string, string | undefined>,
                body: body.toString('utf8'),
              })
            } catch (error) {
              reject(error)
            }
          })
        }
      )
      call.setTimeout(10_000, () => call.destroy(new Error('local cache fixture timeout')))
      call.on('error', reject)
      call.end()
    })
  return {
    ...fixture,
    canonical: canonical.origin,
    get,
    async close() {
      await fixture.app.close()
      await fixture.cms.close()
    },
  }
}

export type PerformanceCacheFixture = Awaited<ReturnType<typeof startPerformanceCacheFixture>>
