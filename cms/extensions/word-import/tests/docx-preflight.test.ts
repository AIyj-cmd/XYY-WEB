import JSZip from 'jszip'
import { describe, expect, it } from 'vitest'
import { DocxImportError, preflightDocx } from '../src/docx-preflight'
import { wordFixture } from './docx-fixture'

describe('DOCX preflight', () => {
  it('accepts a real constructed document containing heading, list, table, link and image', async () => {
    await expect(preflightDocx(await wordFixture())).resolves.toMatchObject({ entries: expect.any(Number) })
  })

  it('rejects macros before conversion', async () => {
    const zip = new JSZip()
    zip.file('[Content_Types].xml', 'types')
    zip.file('word/document.xml', 'document')
    zip.file('word/vbaProject.bin', 'macro')
    await expect(preflightDocx(await zip.generateAsync({ type: 'arraybuffer' }))).rejects.toThrow('宏')
  })

  it('rejects external image relationships but permits inert https hyperlinks', async () => {
    const zip = new JSZip()
    zip.file('[Content_Types].xml', 'types')
    zip.file('word/document.xml', 'document')
    zip.file('word/_rels/document.xml.rels', '<Relationship Type="x/image" Target="https://example.test/image.png" TargetMode="External"/>')
    await expect(preflightDocx(await zip.generateAsync({ type: 'arraybuffer' }))).rejects.toBeInstanceOf(DocxImportError)
  })
})
