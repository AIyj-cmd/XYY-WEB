import { describe, expect, it, vi } from 'vitest'
import { composeImportedDraft } from '../src/docx-import'
import { removeTemporaryImages } from '../src/import-html'
import { createPreviewHtml } from '../src/preview-html'

describe('Luna preview and image reference boundaries', () => {
  it('uses a local Blob URL only for preview and stores only CMS URLs in final HTML', () => {
    const create = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:word-preview-1')
    const revoke = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    const stored = '<p>正文<img data-word-image="word-image-1" alt="预览图"></p>'
    const preview = createPreviewHtml(stored, [{
      key: 'word-image-1', bytes: new Uint8Array([137, 80, 78, 71]), contentType: 'image/png', filename: 'image.png', alt: '预览图',
    }])
    expect(preview.html).toContain('src="blob:word-preview-1"')
    expect(stored).not.toContain('blob:')
    expect(stored).not.toContain('data:image')
    const finalHtml = removeTemporaryImages(stored, new Map([['word-image-1', 'http://localhost:3000/cms/assets/11111111-1111-4111-8111-111111111111']]))
    expect(finalHtml).toContain('src="http://localhost:3000/cms/assets/11111111-1111-4111-8111-111111111111"')
    expect(finalHtml).not.toContain('blob:')
    expect(finalHtml).not.toContain('data:image')
    preview.revoke()
    expect(revoke).toHaveBeenCalledWith('blob:word-preview-1')
    create.mockRestore()
    revoke.mockRestore()
  })

  it('rejects a thirteenth embedded image at composition time', () => {
    const image = '<img src="data:image/png;base64,iVBORw0KGgo=">'
    expect(() => composeImportedDraft(`<h1>标题</h1><p>正文${image.repeat(13)}</p>`)).toThrow('单篇 Word 最多导入 12 张图片')
  })
})
