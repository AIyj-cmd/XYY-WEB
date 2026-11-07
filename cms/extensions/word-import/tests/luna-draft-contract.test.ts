import { describe, expect, it, vi } from 'vitest'
import { createNewsDraft } from '../src/draft-creator'
import type { ImportedDraft } from '../src/import-contract'

const draft: ImportedDraft = {
  title: '契约测试', slug: 'contract-test', category: '行业资讯', summary: '摘要',
  html: '<p>正文<img data-word-image="word-image-1" /></p>',
  images: [{ key: 'word-image-1', bytes: new Uint8Array([1, 2, 3]), contentType: 'image/png', filename: 'image.png', alt: '' }], warnings: [],
}

describe('Luna Directus draft contract', () => {
  it('rejects a non-UUID asset response before creating a news item', async () => {
    const post = vi.fn().mockResolvedValueOnce({ data: { data: { id: 'asset-1' } } })
    await expect(createNewsDraft({ post, defaults: { baseURL: '/cms' } }, draft, () => {})).rejects.toMatchObject({ kind: 'unknown', uploaded: [] })
    expect(post).toHaveBeenCalledTimes(1)
    expect(post.mock.calls.some(([path]) => path === '/items/news')).toBe(false)
  })

  it('reports partial image upload failure and never creates the news item', async () => {
    const post = vi.fn()
      .mockResolvedValueOnce({ data: { data: { id: '11111111-1111-4111-8111-111111111111' } } })
      .mockRejectedValueOnce({ response: { status: 403 } })
    const twoImages = { ...draft, images: [draft.images[0], { ...draft.images[0], key: 'word-image-2' }] }
    await expect(createNewsDraft({ post, defaults: { baseURL: '/cms' } }, twoImages, () => {})).rejects.toMatchObject({ kind: 'failed', uploaded: ['11111111-1111-4111-8111-111111111111'], uploadedFiles: [{ id: '11111111-1111-4111-8111-111111111111', url: `${window.location.origin}/cms/assets/11111111-1111-4111-8111-111111111111` }] })
    expect(post.mock.calls.map(([path]) => path)).toEqual(['/files', '/files'])
  })

  it('locks an HTTP 5xx news response as unknown instead of allowing a blind retry', async () => {
    const post = vi.fn()
      .mockResolvedValueOnce({ data: { data: { id: '11111111-1111-4111-8111-111111111111' } } })
      .mockRejectedValueOnce({ response: { status: 503 } })
    await expect(createNewsDraft({ post, defaults: { baseURL: '/cms' } }, draft, () => {})).rejects.toMatchObject({ kind: 'unknown', uploaded: ['11111111-1111-4111-8111-111111111111'], uploadedFiles: [{ id: '11111111-1111-4111-8111-111111111111', url: `${window.location.origin}/cms/assets/11111111-1111-4111-8111-111111111111` }] })
    expect(post).toHaveBeenCalledTimes(2)
  })

  it('locks a successful news response with no ID as unknown because the write result is ambiguous', async () => {
    const post = vi.fn()
      .mockResolvedValueOnce({ data: { data: { id: '11111111-1111-4111-8111-111111111111' } } })
      .mockResolvedValueOnce({ data: { data: {} } })
    await expect(createNewsDraft({ post, defaults: { baseURL: '/cms' } }, draft, () => {})).rejects.toMatchObject({ kind: 'unknown', uploaded: ['11111111-1111-4111-8111-111111111111'], uploadedFiles: [{ id: '11111111-1111-4111-8111-111111111111', url: `${window.location.origin}/cms/assets/11111111-1111-4111-8111-111111111111` }] })
    expect(post).toHaveBeenCalledTimes(2)
  })
})
