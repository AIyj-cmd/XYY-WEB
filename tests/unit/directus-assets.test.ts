import { beforeEach, describe, expect, it, vi } from 'vitest'

import {
  __resetDirectusAssetCacheForTests,
  fetchPublishedDirectusAsset,
} from '@/lib/directus-assets'
import { __setDirectusRequesterForTests } from '@/lib/directus'

const fileId = '11111111-1111-4111-8111-111111111111'

describe('published Directus asset delivery', () => {
  beforeEach(() => {
    vi.unstubAllEnvs()
    __setDirectusRequesterForTests(null)
    __resetDirectusAssetCacheForTests()
  })

  it('authenticates an upstream file only after finding a published reference', async () => {
    vi.stubEnv('DIRECTUS_CONTENT_TOKEN', 'content-secret')
    vi.stubEnv('DIRECTUS_URL', 'https://directus.test')
    __setDirectusRequesterForTests(async (collection) =>
      collection === 'news' ? [{ cover_image: fileId }] : []
    )
    const fetchMock = vi.fn(async (_input: string | URL | Request, init?: RequestInit) => {
      expect((init?.headers as Headers).get('Authorization')).toBe('Bearer content-secret')
      return new Response('image', { headers: { 'content-type': 'image/png' } })
    })

    const response = await fetchPublishedDirectusAsset(fileId, new Headers(), fetchMock)

    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toBe('image/png')
    await expect(response.text()).resolves.toBe('image')
    expect(fetchMock).toHaveBeenCalledWith(
      `https://directus.test/assets/${fileId}`,
      expect.any(Object)
    )
  })

  it('does not expose unreferenced files or call the asset endpoint', async () => {
    vi.stubEnv('DIRECTUS_CONTENT_TOKEN', 'content-secret')
    __setDirectusRequesterForTests(async () => [])
    const fetchMock = vi.fn()

    const response = await fetchPublishedDirectusAsset(fileId, new Headers(), fetchMock)

    expect(response.status).toBe(404)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('uses only a named CMS image variant when requesting a transformed derivative', async () => {
    vi.stubEnv('DIRECTUS_CONTENT_TOKEN', 'content-secret')
    vi.stubEnv('DIRECTUS_URL', 'https://directus.test')
    __setDirectusRequesterForTests(async (collection) =>
      collection === 'news' ? [{ cover_image: fileId }] : []
    )

    await fetchPublishedDirectusAsset(
      fileId,
      new Headers(),
      async () => new Response('webp', { headers: { 'content-type': 'image/webp' } }),
      undefined,
      'news-card-480'
    )

    const fetchMock = vi.fn(async (...args: Parameters<typeof fetch>) => {
      void args
      return new Response('webp')
    })
    await fetchPublishedDirectusAsset(fileId, new Headers(), fetchMock, undefined, 'news-card-480')
    const upstream = new URL(String(fetchMock.mock.calls[0]?.[0]))
    expect(upstream.pathname).toBe(`/assets/${fileId}`)
    expect([...upstream.searchParams.entries()].sort()).toEqual([
      ['format', 'webp'],
      ['quality', '72'],
      ['width', '480'],
      ['withoutEnlargement', 'false'],
    ])
  })

  it('uses the fixed original-size WebP variant without a fabricated width', async () => {
    vi.stubEnv('DIRECTUS_CONTENT_TOKEN', 'content-secret')
    vi.stubEnv('DIRECTUS_URL', 'https://directus.test')
    __setDirectusRequesterForTests(async (collection) =>
      collection === 'news' ? [{ cover_image: fileId }] : []
    )
    const fetchMock = vi.fn(async (...args: Parameters<typeof fetch>) => {
      void args
      return new Response('webp')
    })

    await fetchPublishedDirectusAsset(
      fileId,
      new Headers(),
      fetchMock,
      undefined,
      'news-article-original'
    )

    const upstream = new URL(String(fetchMock.mock.calls[0]?.[0]))
    expect([...upstream.searchParams.entries()].sort()).toEqual([
      ['format', 'webp'],
      ['quality', '80'],
      ['withoutEnlargement', 'true'],
    ])
  })
})
