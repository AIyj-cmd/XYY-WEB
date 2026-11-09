import { describe, expect, it } from 'vitest'
import { plainTextFromHtml, removeTemporaryImages, sanitizeImportedHtml } from '../src/import-html'
import type { ImportedImage } from '../src/import-contract'

describe('untrusted Word HTML', () => {
  it('keeps editorial blocks but removes executable markup and links', () => {
    const images: ImportedImage[] = []
    const result = sanitizeImportedHtml('<h2>标题</h2><p>文字 <a href="javascript:alert(1)">危险</a></p><script>alert(1)</script><table><tr><td>单元格</td></tr></table>', images)
    expect(result.html).toContain('<h2>标题</h2>')
    expect(result.html).toContain('<table style="min-width: 25px;">')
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

  it('canonicalizes a multi-row table without losing row, column, list, or link semantics', () => {
    const images: ImportedImage[] = []
    const result = sanitizeImportedHtml(
      '<table><thead><tr><th>名称</th><th>说明</th></tr></thead><tbody>' +
        '<tr><td>第一项</td><td><ul><li>第一条</li><li><a href="https://example.test/detail">详情</a></li></ul></td></tr>' +
        '<tr><td>第二项</td><td> </td></tr></tbody></table>',
      images,
    )
    expect(result.html).toBe(
      '<table style="min-width: 50px;"><colgroup><col style="min-width: 25px;"><col style="min-width: 25px;"></colgroup><tbody>' +
        '<tr><th colspan="1" rowspan="1"><p>名称</p></th><th colspan="1" rowspan="1"><p>说明</p></th></tr>' +
        '<tr><td colspan="1" rowspan="1"><p>第一项</p></td><td colspan="1" rowspan="1"><ul><li><p>第一条</p></li><li><p><a rel="noopener noreferrer nofollow" href="https://example.test/detail">详情</a></p></li></ul></td></tr>' +
        '<tr><td colspan="1" rowspan="1"><p>第二项</p></td><td colspan="1" rowspan="1"><p></p></td></tr></tbody></table>',
    )
    expect(result.warnings).toContain('已规范化 1 个表格以兼容 Directus 编辑器；预览即为保存后的可编辑格式。')
  })

  it('preserves legal merged header and row spans with cell content in their original positions', () => {
    const images: ImportedImage[] = []
    const result = sanitizeImportedHtml(
      '<table><thead><tr><th colspan="2">合并表头</th></tr></thead><tbody>' +
        '<tr><td rowspan="2">跨行首列</td><td><ul><li>列表项</li></ul><a href="https://example.test/a">链接</a></td></tr>' +
        '<tr><td><p><img src="data:image/png;base64,AQID" alt="单元格图"></p></td></tr></tbody></table>',
      images,
    )
    expect(images).toHaveLength(1)
    expect(result.html).toContain('<table style="min-width: 50px;"><colgroup><col style="min-width: 25px;"><col style="min-width: 25px;"></colgroup>')
    expect(result.html).toContain('<th colspan="2" rowspan="1"><p>合并表头</p></th>')
    expect(result.html).toContain('<td colspan="1" rowspan="2"><p>跨行首列</p></td>')
    expect(result.html).toContain('<ul><li><p>列表项</p></li></ul><p><a rel="noopener noreferrer nofollow" href="https://example.test/a">链接</a></p>')
    expect(result.html).toContain('<img data-word-image="word-image-1" alt="单元格图">')
  })

  it.each(['0', '-1', '1.5', '101', 'abc'])('rejects an invalid table span instead of guessing a replacement: %s', (span) => {
    expect(() => sanitizeImportedHtml(`<table><tr><td colspan="${span}">不安全</td></tr></table>`, [])).toThrow('无法安全导入')
  })

  it('uses Directus canonical block-image and link attribute forms only after upload', () => {
    const stored = removeTemporaryImages(
      '<p>图片前<img data-word-image="word-image-1" alt="示图">图片后</p>',
      new Map([['word-image-1', 'https://cms.example.test/assets/11111111-1111-4111-8111-111111111111']]),
    )
    expect(stored).toBe(
      '<p>图片前</p><img src="https://cms.example.test/assets/11111111-1111-4111-8111-111111111111" alt="示图" loading="lazy"><p>图片后</p>',
    )
  })

  it('keeps nested bold and italic text when an inline Word image becomes a block image', () => {
    const stored = removeTemporaryImages(
      '<p><strong>加粗前<img data-word-image="word-image-1">加粗后 <em>斜体后</em></strong></p>',
      new Map([['word-image-1', 'https://cms.example.test/assets/11111111-1111-4111-8111-111111111111']]),
    )
    expect(stored).toBe(
      '<p><strong>加粗前</strong></p><img src="https://cms.example.test/assets/11111111-1111-4111-8111-111111111111" loading="lazy"><p><strong>加粗后 <em>斜体后</em></strong></p>',
    )
  })
})
