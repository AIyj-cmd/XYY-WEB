import type { ImportedImage } from './import-contract'

/**
 * Creates browser-only Blob URLs for the already sanitized embedded images.
 * The returned HTML is never used for draft creation; `draft.html` continues
 * to contain only `data-word-image` keys until the CMS upload succeeds.
 */
export function createPreviewHtml(html: string, images: ImportedImage[]) {
  const parsed = new DOMParser().parseFromString(html, 'text/html')
  const sourceByKey = new Map(images.map((image) => [image.key, image]))
  const urls: string[] = []
  for (const image of [...parsed.images]) {
    const source = sourceByKey.get(image.getAttribute('data-word-image') ?? '')
    if (!source) continue
    const bytes = new Uint8Array(source.bytes.byteLength)
    bytes.set(source.bytes)
    const url = URL.createObjectURL(new Blob([bytes.buffer], { type: source.contentType }))
    urls.push(url)
    image.setAttribute('src', url)
  }
  return {
    html: parsed.body.innerHTML,
    revoke() {
      for (const url of urls) URL.revokeObjectURL(url)
    },
  }
}
