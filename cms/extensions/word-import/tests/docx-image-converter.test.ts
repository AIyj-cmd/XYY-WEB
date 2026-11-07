import { describe, expect, it, vi } from 'vitest'
import { createLimitedImageConverter } from '../src/docx-image-converter'
import { DOCX_LIMITS } from '../src/import-contract'

describe('Mammoth image conversion limits', () => {
  it('does not read or base64-expand the thirteenth image reference', async () => {
    let convert: ((image: { contentType: string; readAsArrayBuffer(): Promise<ArrayBuffer> }) => Promise<{ src: string }>) | undefined
    const gate = createLimitedImageConverter({ imgElement(callback) { convert = callback; return callback } })
    const read = vi.fn(async () => new Uint8Array([137, 80, 78, 71]).buffer)

    for (let index = 0; index < DOCX_LIMITS.images + 1; index += 1)
      await convert?.({ contentType: 'image/png', readAsArrayBuffer: read })

    expect(read).toHaveBeenCalledTimes(DOCX_LIMITS.images)
    expect(() => gate.assertWithinBounds()).toThrow('最多导入')
  })
})
