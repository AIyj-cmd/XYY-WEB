import { describe, expect, it } from 'vitest'
import { plainTextFromHtml, sanitizeImportedHtml } from '../src/import-html'
import type { ImportedImage } from '../src/import-contract'

describe('untrusted Word HTML', () => {
  it('keeps editorial blocks but removes executable markup and links', () => {
    const images: ImportedImage[] = []
    const result = sanitizeImportedHtml('<h2>标题</h2><p>文字 <a href="javascript:alert(1)">危险</a></p><script>alert(1)</script><table><tr><td>单元格</td></tr></table>', images)
    expect(result.html).toContain('<h2>标题</h2>')
    expect(result.html).toContain('<table>')
    expect(result.html).not.toContain('javascript:')
    expect(result.html).not.toContain('<script')
    expect(plainTextFromHtml(result.html)).toContain('单元格')
  })

  it('keeps an embedded permitted image only as a temporary key', () => {
    const images: ImportedImage[] = []
    const result = sanitizeImportedHtml('<p><img src="data:image/png;base64,AQID" alt="示图"></p>', images)
    expect(result.html).toContain('data-word-image="word-image-1"')
    expect(images).toHaveLength(1)
  })
})
