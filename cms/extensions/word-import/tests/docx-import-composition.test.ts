import mammoth from 'mammoth/mammoth.browser'
import { describe, expect, it } from 'vitest'
import { composeImportedDraft } from '../src/docx-import'
import { WORD_STYLE_MAP } from '../src/docx-style-map'
import { wordFixture } from './docx-fixture'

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
})
