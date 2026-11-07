import JSZip from 'jszip'
import { describe, expect, it } from 'vitest'
import { DocxImportError, preflightDocx } from '../src/docx-preflight'
import { sanitizeImportedHtml } from '../src/import-html'
import type { ImportedImage } from '../src/import-contract'

async function minimalDocx() {
  const zip = new JSZip()
  zip.file('[Content_Types].xml', 'types')
  zip.file('word/document.xml', 'document')
  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' })
}

describe('Luna Word security and boundary coverage', () => {
  it('rejects a renamed, truncated, or otherwise non-ZIP file', async () => {
    await expect(preflightDocx(new TextEncoder().encode('not a docx').buffer)).rejects.toBeInstanceOf(DocxImportError)
    const valid = await minimalDocx()
    await expect(preflightDocx(valid.slice(0, valid.byteLength - 3).buffer)).rejects.toBeInstanceOf(DocxImportError)
  })

  it('enforces the real expanded stream budget even when central-directory size is understated', async () => {
    const zip = new JSZip()
    zip.file('[Content_Types].xml', 'types')
    zip.file('word/document.xml', 'document')
    zip.file('word/large.bin', new Uint8Array(25 * 1024 * 1024))
    const bytes = await zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE', compressionOptions: { level: 9 } })
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
    let central = -1
    for (let offset = bytes.byteLength - 46; offset >= 0; offset -= 1) {
      if (view.getUint32(offset, true) === 0x02014b50) { central = offset; break }
    }
    expect(central).toBeGreaterThanOrEqual(0)
    // Keep the compressed size honest but understate only the expanded size.
    view.setUint32(central + 24, 1, true)
    await expect(preflightDocx(bytes.buffer as ArrayBuffer)).rejects.toThrow('超过限制')
  }, 30_000)

  it('does not fetch or preserve executable HTML, unsafe URLs, or external images', () => {
    const images: ImportedImage[] = []
    const result = sanitizeImportedHtml(
      '<p onclick="alert(1)"><a href="javascript:alert(1)">危险</a> <a href="https://example.test/a">安全</a></p>' +
      '<script src="https://evil.test/x.js">bad</script><img src="https://evil.test/x.png"><img src="data:image/png;base64,AQID" onerror="alert(1)">',
      images,
    )
    expect(result.html).toContain('安全')
    expect(result.html).not.toContain('javascript:')
    expect(result.html).not.toContain('onclick')
    expect(result.html).not.toContain('evil.test')
    expect(result.html).not.toContain('onerror')
    expect(images).toHaveLength(1)
  })
})
