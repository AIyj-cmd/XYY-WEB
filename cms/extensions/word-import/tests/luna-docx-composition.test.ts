import JSZip from 'jszip'
import mammoth from 'mammoth/mammoth.browser'
import { describe, expect, it } from 'vitest'
import { composeImportedDraft } from '../src/docx-import'
import { WORD_STYLE_MAP } from '../src/docx-style-map'
import { wordFixture } from './docx-fixture'

const validPng = Uint8Array.from(
  atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='),
  (character) => character.charCodeAt(0),
)

async function validWordFixture(options: { includeHeading?: boolean } = {}) {
  const zip = await JSZip.loadAsync(await wordFixture(options))
  zip.file('word/media/image1.png', validPng)
  zip.file('word/numbering.xml', '<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:numFmt w:val="decimal"/><w:lvlText w:val="%1."/></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>')
  return zip.generateAsync({ type: 'arraybuffer', compression: 'DEFLATE' })
}

async function compose(options: { includeHeading?: boolean } = {}) {
  const converted = await mammoth.convertToHtml(
    { arrayBuffer: await validWordFixture(options) },
    { includeEmbeddedStyleMap: false, styleMap: WORD_STYLE_MAP },
  )
  return composeImportedDraft(converted.value, converted.messages.map((message) => message.message))
}

describe('Luna real DOCX composition', () => {
  it('keeps the actual title out of the body while preserving first paragraph and valid PNG bytes', async () => {
    const draft = await compose()
    expect(draft.title).toBe('测试标题')
    expect(draft.html).not.toContain('测试标题')
    expect(draft.html).toContain('第一段正文')
    expect(draft.html).toContain('<ol>')
    expect(draft.html).toContain('表格内容')
    expect(draft.html).toContain('https://example.test/reference')
    expect(draft.images).toHaveLength(1)
    expect(draft.images[0].contentType).toBe('image/png')
    expect([...draft.images[0].bytes.slice(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10])
    expect(draft.images[0].bytes.byteLength).toBeGreaterThan(8)
  })

  it('keeps the first paragraph when no Word title exists and asks for an editable title', async () => {
    const draft = await compose({ includeHeading: false })
    expect(draft.title).toBe('')
    expect(draft.html).toContain('第一段正文')
    expect(draft.warnings).toContain('未识别到 Word 标题；请在预览中填写标题，首段正文已完整保留。')
  })
})
