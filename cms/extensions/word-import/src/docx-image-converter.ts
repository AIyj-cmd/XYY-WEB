import { DOCX_LIMITS } from './import-contract'
import { DocxImportError } from './docx-preflight'

type MammothImage = {
  contentType: string
  readAsArrayBuffer(): Promise<ArrayBuffer>
}

type ImageElementFactory = {
  imgElement(convert: (image: MammothImage) => Promise<{ src: string }>): unknown
}

function base64(bytes: Uint8Array) {
  let binary = ''
  for (let offset = 0; offset < bytes.length; offset += 32_768)
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 32_768))
  return btoa(binary)
}

/** Enforces image limits before Mammoth turns binary image data into base64 HTML. */
export function createLimitedImageConverter(images: ImageElementFactory) {
  let count = 0
  let oversized = false
  const convertImage = images.imgElement(async (image) => {
    count += 1
    // Mammoth recovers converter errors, so do not throw here. Returning an
    // empty, inert data URL avoids a remote request; assertWithinBounds then
    // rejects the entire conversion. Crucially, the 13th image is never read.
    if (count > DOCX_LIMITS.images) return { src: 'data:image/png;base64,' }
    const buffer = await image.readAsArrayBuffer()
    if (buffer.byteLength === 0 || buffer.byteLength > DOCX_LIMITS.imageBytes) {
      oversized = true
      return { src: 'data:image/png;base64,' }
    }
    return { src: `data:${image.contentType};base64,${base64(new Uint8Array(buffer))}` }
  })
  return {
    convertImage,
    assertWithinBounds() {
      if (count > DOCX_LIMITS.images)
        throw new DocxImportError(`单篇 Word 最多导入 ${DOCX_LIMITS.images} 张图片。`)
      if (oversized) throw new DocxImportError(`Word 单张图片不得超过 ${DOCX_LIMITS.imageBytes / 1024 / 1024} MB。`)
    },
  }
}
