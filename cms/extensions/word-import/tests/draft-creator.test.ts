import { describe, expect, it, vi } from 'vitest'
import { createNewsDraft } from '../src/draft-creator'
import type { ImportedDraft } from '../src/import-contract'

const draft: ImportedDraft = { title: '标题', slug: 'news-test', category: '行业资讯', summary: '摘要', html: '<p>正文<img data-word-image="word-image-1" alt="图片" /></p>', images: [{ key: 'word-image-1', bytes: new Uint8Array([1, 2]), contentType: 'image/png', filename: 'image.png', alt: '图片' }], warnings: [] }

describe('draft creation', () => {
  it('uploads images and then creates an unpublished draft', async () => {
    const assetId = '11111111-1111-4111-8111-111111111111'
    const post = vi.fn().mockResolvedValueOnce({ data: { data: { id: assetId } } }).mockResolvedValueOnce({ data: { data: { id: 9 } } })
    await expect(createNewsDraft({ post, defaults: { baseURL: '/cms' } }, draft, () => {})).resolves.toBe(9)
    expect(post.mock.calls[1][0]).toBe('/items/news')
    expect(post.mock.calls[1][1]).toMatchObject({ status: 'draft', published_at: null, content: `<p>正文<img alt="图片" src="${window.location.origin}/cms/assets/${assetId}" loading="lazy"></p>` })
  })
  it('does not retry an unknown create request', async () => {
    const assetId = '11111111-1111-4111-8111-111111111111'
    const post = vi.fn().mockResolvedValueOnce({ data: { data: { id: assetId } } }).mockRejectedValueOnce({ request: {}, code: 'ECONNABORTED' })
    await expect(createNewsDraft({ post, defaults: { baseURL: '/cms' } }, draft, () => {})).rejects.toMatchObject({ kind: 'unknown', uploaded: [assetId] })
    expect(post).toHaveBeenCalledTimes(2)
  })
  it('shows a file permission failure and never creates a news item', async () => {
    const post = vi.fn().mockRejectedValue({ response: { status: 403 } })
    await expect(createNewsDraft({ post, defaults: { baseURL: '/cms' } }, draft, () => {})).rejects.toMatchObject({ kind: 'failed' })
    expect(post).toHaveBeenCalledTimes(1)
  })
  it('uses the current CMS base path for rich-text image URLs', async () => {
    const assetId = '11111111-1111-4111-8111-111111111111'
    const post = vi.fn().mockResolvedValueOnce({ data: { data: { id: assetId } } }).mockResolvedValueOnce({ data: { data: { id: 10 } } })
    await createNewsDraft({ post, defaults: { baseURL: '/cms' } }, draft, () => {})
    expect(post.mock.calls[1][1]).toMatchObject({ content: expect.stringContaining(`src="${window.location.origin}/cms/assets/${assetId}"`) })
  })

  it('rejects invalid editable metadata before any upload', async () => {
    const post = vi.fn()
    await expect(createNewsDraft({ post }, { ...draft, slug: 'Not A Slug' }, () => {})).rejects.toMatchObject({ kind: 'failed' })
    expect(post).not.toHaveBeenCalled()
  })

  it.each([
    () => ({ data: { data: {} } }),
    () => Promise.reject({ response: { status: 500 } }),
  ])('locks an unconfirmable article response instead of retrying it', async (articleResponse) => {
    const assetId = '11111111-1111-4111-8111-111111111111'
    const post = vi.fn().mockResolvedValueOnce({ data: { data: { id: assetId } } }).mockImplementationOnce(articleResponse)
    await expect(createNewsDraft({ post, defaults: { baseURL: '/cms' } }, draft, () => {})).rejects.toMatchObject({ kind: 'unknown' })
    expect(post).toHaveBeenCalledTimes(2)
  })

  it('names already uploaded files when a later image write becomes unknown', async () => {
    const assetId = '11111111-1111-4111-8111-111111111111'
    const post = vi.fn().mockResolvedValueOnce({ data: { data: { id: assetId } } }).mockRejectedValueOnce({ response: { status: 500 } })
    const withTwoImages: ImportedDraft = {
      ...draft,
      images: [...draft.images, { ...draft.images[0], key: 'word-image-2', filename: 'image-2.png' }],
    }
    await expect(createNewsDraft({ post, defaults: { baseURL: '/cms' } }, withTwoImages, () => {})).rejects.toMatchObject({ kind: 'unknown', uploaded: [assetId] })
    expect(post).toHaveBeenCalledTimes(2)
  })

  it('locks a timeout response because CMS may have committed the draft', async () => {
    const assetId = '11111111-1111-4111-8111-111111111111'
    const post = vi.fn().mockResolvedValueOnce({ data: { data: { id: assetId } } }).mockRejectedValueOnce({ response: { status: 408 } })
    await expect(createNewsDraft({ post, defaults: { baseURL: '/cms' } }, draft, () => {})).rejects.toMatchObject({ kind: 'unknown', uploaded: [assetId] })
  })
})
