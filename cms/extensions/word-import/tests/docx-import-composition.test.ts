import mammoth from 'mammoth/mammoth.browser'
import { describe, expect, it } from 'vitest'
import { composeImportedDraft } from '../src/docx-import'
import { removeTemporaryImages } from '../src/import-html'
import { WORD_STYLE_MAP } from '../src/docx-style-map'
import { mergedTableWordFixture, wordFixture } from './docx-fixture'

describe('converted DOCX title and body composition', () => {
  it('uses an actual Heading 1 as title while preserving the first body paragraph', async () => {
    const converted = await mammoth.convertToHtml(
      { arrayBuffer: await wordFixture() },
      { includeEmbeddedStyleMap: false, styleMap: WORD_STYLE_MAP },
    )
    const draft = composeImportedDraft(converted.value, converted.messages.map((message) => message.message))

    expect(draft.title).toBe('测试标题')
    expect(draft.html).not.toContain('测试标题')
    expect(draft.html).toContain('第一段正文')
    expect(draft.html).toContain('列表项')
    expect(draft.html).toContain('表格内容')
    expect(draft.html).toContain('链接文字')
    expect(draft.images).toHaveLength(1)
  })

  it('keeps a titleless DOCX first paragraph in the body and asks for a title', async () => {
    const converted = await mammoth.convertToHtml(
      { arrayBuffer: await wordFixture({ includeHeading: false }) },
      { includeEmbeddedStyleMap: false, styleMap: WORD_STYLE_MAP },
    )
    const draft = composeImportedDraft(converted.value, converted.messages.map((message) => message.message))

    expect(draft.title).toBe('')
    expect(draft.html).toContain('第一段正文')
    expect(draft.warnings).toContain('未识别到 Word 标题；请在预览中填写标题，首段正文已完整保留。')
  })

  it('emits Directus canonical rich-text HTML after its local image reference is replaced', async () => {
    const converted = await mammoth.convertToHtml(
      { arrayBuffer: await wordFixture() },
      { includeEmbeddedStyleMap: false, styleMap: WORD_STYLE_MAP },
    )
    const draft = composeImportedDraft(converted.value, converted.messages.map((message) => message.message))
    const content = removeTemporaryImages(draft.html, new Map([
      ['word-image-1', 'https://cms.example.test/assets/11111111-1111-4111-8111-111111111111'],
    ]))
    expect(content).toContain('<p>列表项</p>')
    expect(content).toContain('<table style="min-width: 25px;"><colgroup><col style="min-width: 25px;"></colgroup><tbody><tr><td colspan="1" rowspan="1"><p>表格内容</p></td></tr></tbody></table>')
    expect(content).toContain('<a rel="noopener noreferrer nofollow" href="https://example.test/reference">链接文字</a>')
    expect(content).toContain('<img src="https://cms.example.test/assets/11111111-1111-4111-8111-111111111111" loading="lazy">')
  })

  it('keeps merged header and row spans from a DOCX table through Mammoth and final rich text', async () => {
    const converted = await mammoth.convertToHtml(
      { arrayBuffer: await mergedTableWordFixture() },
      { includeEmbeddedStyleMap: false, styleMap: WORD_STYLE_MAP },
    )
    expect(converted.value).toContain('colspan="2"')
    expect(converted.value).toContain('rowspan="2"')
    const draft = composeImportedDraft(converted.value, converted.messages.map((message) => message.message))
    const content = removeTemporaryImages(draft.html, new Map([
      ['word-image-1', 'https://cms.example.test/assets/11111111-1111-4111-8111-111111111111'],
    ]))
    expect(content).toContain('<td colspan="2" rowspan="1"><p>合并表头</p></td>')
    expect(content).toContain('<td colspan="1" rowspan="2"><p>跨行首列</p></td>')
    expect(content).toContain('<ul><li><p>单元格列表</p></li></ul>')
    expect(content).toContain('<a rel="noopener noreferrer nofollow" href="https://example.test/reference">单元格链接</a>')
    expect(content).toContain('<img src="https://cms.example.test/assets/11111111-1111-4111-8111-111111111111" loading="lazy">')
  })
})
