import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import {
  NO_STORE,
  PUBLIC_HTML_CACHE_CONTROL,
  createPublicHtmlCachePolicy,
} from '../../server/public-html-cache.mjs'

const express = createRequire(import.meta.url)('express')
const server = createServer()
let origin: string

beforeAll(async () => {
  const app = express()
  app.use(createPublicHtmlCachePolicy())
  app.get('/public', (_request: unknown, response: any) =>
    response.type('html').send('<main>public</main>')
  )
  app.get('/set-cookie', (_request: unknown, response: any) => {
    response.cookie('preview', '1').type('html').send('<main>private</main>')
  })
  app.get('/error', (_request: unknown, response: any) =>
    response.status(404).type('html').send('missing')
  )
  app.get('/preview/draft', (_request: unknown, response: any) =>
    response.type('html').send('preview')
  )
  app.get(['/api', '/preview', '/contact', '/en/contact'], (_request: unknown, response: any) =>
    response.type('html').send('private root')
  )
  app.get('/asset.png', (_request: unknown, response: any) =>
    response.set('Cache-Control', 'public, max-age=31536000, immutable').type('png').send('asset')
  )
  app.get('/write-head-object', (_request: unknown, response: any) => {
    response.writeHead(200, { 'Content-Type': 'text/html', 'Cache-Control': 'max-age=999' })
    response.end('public')
  })
  app.get('/write-head-raw', (_request: unknown, response: any) => {
    response.writeHead(200, ['Content-Type', 'text/html', 'Set-Cookie', 'preview=1'])
    response.end('private')
  })
  app.get('/write-head-message', (_request: unknown, response: any) => {
    response.writeHead(200, 'OK', { 'Content-Type': 'text/html' })
    response.end('public')
  })
  app.get('/write-head-overrides', (_request: unknown, response: any) => {
    response.set('Content-Type', 'application/json')
    response.set('Cache-Control', 'public, max-age=31536000, immutable')
    response.writeHead(200, { 'Content-Type': 'text/html' })
    response.end('public')
  })
  app.get('/private-cache', (_request: unknown, response: any) =>
    response.set('Cache-Control', 'private, max-age=60').type('html').send('private')
  )
  app.get('/private-cache-field', (_request: unknown, response: any) =>
    response.set('Cache-Control', 'private="X-Custom"').type('html').send('private')
  )
  app.get('/no-cache-field', (_request: unknown, response: any) =>
    response.set('Cache-Control', 'no-cache="X-Custom"').type('html').send('private')
  )
  app.all('/api/example', (_request: unknown, response: any) => response.type('html').send('api'))
  app.use((_request: unknown, response: any) => response.status(404).type('html').send('missing'))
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
})

describe('public HTML cache policy', () => {
  it.each(['GET', 'HEAD'])(
    'short-caches anonymous successful HTML %s responses',
    async (method) => {
      const response = await fetch(`${origin}/public`, { method })
      expect(response.status).toBe(200)
      expect(response.headers.get('cache-control')).toBe(PUBLIC_HTML_CACHE_CONTROL)
    }
  )

  it.each([
    ['/public', { headers: { cookie: 'preview=1' } }],
    ['/public', { headers: { authorization: 'Bearer private' } }],
    ['/set-cookie', {}],
    ['/api/example', {}],
    ['/api', {}],
    ['/contact', {}],
    ['/en/contact', {}],
    ['/preview', {}],
    ['/preview/draft', {}],
    ['/error', {}],
    ['/public', { method: 'POST' }],
  ])(
    'keeps sensitive, non-public, unsuccessful, and unsafe responses no-store: %s',
    async (path, init) => {
      const response = await fetch(`${origin}${path}`, init)
      expect(response.headers.get('cache-control')).toBe(NO_STORE)
    }
  )

  it('does not trust an arbitrary downstream public resource header', async () => {
    const response = await fetch(`${origin}/asset.png`)
    expect(response.headers.get('cache-control')).toBe(NO_STORE)
  })

  it.each([
    ['/write-head-object', PUBLIC_HTML_CACHE_CONTROL],
    ['/write-head-message', PUBLIC_HTML_CACHE_CONTROL],
    ['/write-head-overrides', PUBLIC_HTML_CACHE_CONTROL],
    ['/write-head-raw', NO_STORE],
    ['/private-cache', NO_STORE],
    ['/private-cache-field', NO_STORE],
    ['/no-cache-field', NO_STORE],
    ['/public?preview=1', NO_STORE],
    ['/public?draft=1', NO_STORE],
    ['/public?token=1', NO_STORE],
  ])('enforces policy when headers are committed explicitly: %s', async (path, cacheControl) => {
    const response = await fetch(`${origin}${path}`)
    expect(response.headers.get('cache-control')).toBe(cacheControl)
  })
})
