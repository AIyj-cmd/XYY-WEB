import { createServer, request as httpRequest } from 'node:http'
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { createPublicHtmlCachePolicy } from '../../server/public-html-cache.mjs'
import { createStaticAssetCacheHeaders } from '../../server/static-asset-cache.mjs'

const express = createRequire(import.meta.url)('express')
const publicAsset = '/_astro/hash.0123456789ab.js'
const cmsAsset = '/api/cms-assets/11111111-1111-4111-8111-111111111111'
const server = createServer()
let directory: string
let origin: string

function rawRequest(path: string, headers: Record<string, string> = {}) {
  return new Promise<{ status: number; headers: Record<string, string | string[] | undefined> }>(
    (resolve, reject) => {
      const request = httpRequest(`${origin}${path}`, { headers }, (response) => {
        response.resume()
        response.on('end', () =>
          resolve({ status: response.statusCode ?? 0, headers: response.headers })
        )
      })
      request.on('error', reject)
      request.end()
    }
  )
}

beforeAll(async () => {
  directory = await mkdtemp(join(tmpdir(), 'xyy-public-resource-cache-'))
  const target = join(directory, publicAsset)
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, 'console.log("public")')

  const app = express()
  app.use(createPublicHtmlCachePolicy())
  app.use(express.static(directory, { setHeaders: createStaticAssetCacheHeaders(directory) }))
  app.get('/api/cms-assets/:id', (request: any, response: any) => {
    if (request.params.id !== cmsAsset.split('/').at(-1)) return response.status(404).end()
    if (request.query.error) return response.status(503).type('webp').send('error')
    response.set(
      'Cache-Control',
      request.query.private ? 'private, max-age=300' : 'public, max-age=300'
    )
    if (request.query.setcookie) response.cookie('private', '1')
    if (request.get('if-none-match') === '"cms-v1"') return response.status(304).end()
    response.set('ETag', '"cms-v1"').type('webp').send('image')
  })
  app.get('/api/public-json', (_request: unknown, response: any) =>
    response.set('Cache-Control', 'public, max-age=300').json({ public: true })
  )
  server.on('request', app)
  await new Promise<void>((done) => server.listen(0, '127.0.0.1', done))
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('Missing test address')
  origin = `http://127.0.0.1:${address.port}`
})

afterAll(async () => {
  await new Promise<void>((done, reject) =>
    server.close((error) => (error ? reject(error) : done()))
  )
  await rm(directory, { recursive: true, force: true })
})

describe('trusted public resource cache policy', () => {
  it.each(['GET', 'HEAD'])(
    'preserves static and public CMS resource contracts: %s',
    async (method) => {
      const credentialHeaders: readonly (HeadersInit | undefined)[] = [
        undefined,
        { cookie: 'analytics=1' },
        { authorization: 'Bearer private' },
      ]
      for (const headers of credentialHeaders) {
        for (const [path, cacheControl] of [
          [publicAsset, 'public, max-age=31536000, immutable'],
          [cmsAsset, 'public, max-age=300'],
        ]) {
          const response = await fetch(`${origin}${path}`, { headers, method })
          expect(response.status).toBe(200)
          expect(response.headers.get('cache-control')).toBe(cacheControl)
        }
      }
    }
  )

  it('retains marked static and explicit public CMS cache headers for 304 revalidation', async () => {
    const staticResponse = await rawRequest(publicAsset)
    expect(staticResponse.headers.etag).toBeTruthy()
    const staticRevalidated = await rawRequest(publicAsset, {
      'if-none-match': String(staticResponse.headers.etag),
    })
    expect(staticRevalidated.status).toBe(304)
    expect(staticRevalidated.headers['cache-control']).toBe('public, max-age=31536000, immutable')

    const cmsRevalidated = await rawRequest(cmsAsset, { 'if-none-match': '"cms-v1"' })
    expect(cmsRevalidated.status).toBe(304)
    expect(cmsRevalidated.headers['cache-control']).toBe('public, max-age=300')
  })

  it.each([
    ['/api/public-json', {}],
    ['/api/cms-assets/not-a-directus-id', {}],
    [`${cmsAsset}?setcookie=1`, {}],
    [`${cmsAsset}?private=1`, {}],
    [`${cmsAsset}?error=1`, {}],
    [cmsAsset, { method: 'POST' }],
  ])(
    'keeps untrusted, invalid, cookie-setting, and unsafe resources no-store: %s',
    async (path, init) => {
      const response = await fetch(`${origin}${path}`, init)
      expect(response.headers.get('cache-control')).toBe('no-store')
    }
  )
})
