import { describe, expect, it, vi } from 'vitest'
import { loadGalleryImage } from '../../src/scripts/about/gallery-hydration'

function fixture(complete = false) {
  const image = Object.assign(new EventTarget(), {
    dataset: { src: '/thumbnail.webp' },
    src: '',
    loading: 'lazy',
    complete,
    naturalWidth: complete ? 100 : 0,
  })
  const gallery = { dataset: {} }
  const controller = new AbortController()
  const load = () =>
    loadGalleryImage(
      image as unknown as HTMLImageElement,
      gallery as HTMLElement,
      controller.signal
    )
  return { image, gallery, controller, load }
}

describe('gallery thumbnail loading', () => {
  it('sets the source only when explicitly scheduled and settles on load', async () => {
    const f = fixture()
    expect(f.image.src).toBe('')
    const result = f.load()
    expect(f.image.src).toBe('/thumbnail.webp')
    expect(f.image.dataset.src).toBeUndefined()
    f.image.dispatchEvent(new Event('load'))
    await result
    expect(f.gallery.dataset).toEqual({})
  })
  it('settles immediately when already decoded', async () => {
    await fixture(true).load()
  })
  it('reports an error once without blocking later batches', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      const f = fixture()
      const result = f.load()
      f.image.dispatchEvent(new Event('error'))
      f.image.dispatchEvent(new Event('error'))
      await result
      expect(f.gallery.dataset).toEqual({ galleryFailures: '1' })
      expect(error).toHaveBeenCalledOnce()
    } finally {
      error.mockRestore()
    }
  })
  it('cleans pending image listeners on abort', async () => {
    const f = fixture()
    const result = f.load()
    f.controller.abort()
    await result
    f.image.dispatchEvent(new Event('error'))
    expect(f.gallery.dataset).toEqual({})
  })
  it('never attaches a source after disposal', async () => {
    const f = fixture()
    f.controller.abort()
    await f.load()
    expect(f.image.src).toBe('')
  })
})
