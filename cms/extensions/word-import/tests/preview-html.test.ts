import { afterEach, describe, expect, it, vi } from 'vitest'
import { createPreviewHtml } from '../src/preview-html'

describe('local imported-image preview', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('uses a Blob URL only in preview HTML and releases it on cleanup', () => {
    const create = vi.fn(() => 'blob:word-preview-1')
    const revoke = vi.fn()
    vi.stubGlobal('URL', { createObjectURL: create, revokeObjectURL: revoke })
    const storedHtml = '<p><img data-word-image="word-image-1" alt="图" /></p>'
    const preview = createPreviewHtml(storedHtml, [{
      key: 'word-image-1', bytes: new Uint8Array([137, 80, 78, 71]), contentType: 'image/png', filename: 'image.png', alt: '图',
    }])

    expect(storedHtml).not.toContain('blob:')
    expect(storedHtml).not.toContain('data:image')
    expect(preview.html).toContain('src="blob:word-preview-1"')
    expect(preview.html).toContain('data-word-image="word-image-1"')
    preview.revoke()
    expect(revoke).toHaveBeenCalledWith('blob:word-preview-1')
  })

  it('does not add a URL for an unknown temporary image key', () => {
    const create = vi.fn()
    vi.stubGlobal('URL', { createObjectURL: create, revokeObjectURL: vi.fn() })
    const preview = createPreviewHtml('<img data-word-image="not-imported" />', [])
    expect(create).not.toHaveBeenCalled()
    expect(preview.html).not.toContain('src=')
  })
})
