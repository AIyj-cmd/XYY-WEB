import type { ImportedImage } from './import-contract'

const allowedTags = new Set([
  'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'a', 'strong', 'em', 'br', 'img',
])
const imageTypes = new Map<string, ImportedImage['contentType']>([
  ['image/jpeg', 'image/jpeg'], ['image/jpg', 'image/jpeg'], ['image/png', 'image/png'], ['image/gif', 'image/gif'], ['image/webp', 'image/webp'],
])

function safeUrl(value: string) {
  try {
    const url = new URL(value, window.location.origin)
    return ['http:', 'https:', 'mailto:', 'tel:'].includes(url.protocol) ? url.href : null
  } catch { return null }
}

function imageFilename(type: ImportedImage['contentType'], index: number) {
  const ext = type === 'image/jpeg' ? 'jpg' : type.slice('image/'.length)
  return `word-image-${index + 1}.${ext}`
}

/** Turn untrusted Mammoth output into the subset accepted by the news editor. */
export function sanitizeImportedHtml(raw: string, images: ImportedImage[]) {
  const parsed = new DOMParser().parseFromString(raw, 'text/html')
  const output = document.createElement('div')
  const warnings: string[] = []
  let imageIndex = 0
  const visit = (node: Node, parent: HTMLElement) => {
    if (node.nodeType === Node.TEXT_NODE) {
      parent.append(document.createTextNode(node.textContent ?? ''))
      return
    }
    if (!(node instanceof HTMLElement)) return
    const tag = node.tagName.toLowerCase()
    if (!allowedTags.has(tag)) {
      warnings.push(`已移除不支持的 ${tag} 内容。`)
      for (const child of [...node.childNodes]) visit(child, parent)
      return
    }
    if (tag === 'img') {
      const matched = (node.getAttribute('src') ?? '').match(/^data:([^;,]+);base64,([a-z0-9+/=\s]+)$/i)
      const contentType = matched && imageTypes.get(matched[1].toLowerCase())
      if (!matched || !contentType) {
        warnings.push('已移除外部或不支持格式的图片。')
        return
      }
      const binary = atob(matched[2].replace(/\s/g, ''))
      const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0))
      if (bytes.byteLength === 0 || bytes.byteLength > 5 * 1024 * 1024) {
        warnings.push('已移除超过 5 MB 或为空的图片。')
        return
      }
      const key = `word-image-${imageIndex + 1}`
      images.push({ key, bytes, contentType, filename: imageFilename(contentType, imageIndex), alt: node.getAttribute('alt')?.slice(0, 200) ?? '' })
      imageIndex += 1
      const image = document.createElement('img')
      image.setAttribute('data-word-image', key)
      image.setAttribute('alt', node.getAttribute('alt')?.slice(0, 200) ?? '')
      parent.append(image)
      return
    }
    const element = document.createElement(tag)
    if (tag === 'a') {
      const href = safeUrl(node.getAttribute('href') ?? '')
      if (!href) {
        warnings.push('已移除不安全链接地址。')
        for (const child of [...node.childNodes]) visit(child, parent)
        return
      }
      element.setAttribute('href', href)
      element.setAttribute('rel', 'noopener noreferrer nofollow')
    }
    for (const child of [...node.childNodes]) visit(child, element)
    parent.append(element)
  }
  for (const node of [...parsed.body.childNodes]) visit(node, output)
  return { html: output.innerHTML, warnings: [...new Set(warnings)] }
}

export function removeTemporaryImages(html: string, uploaded: Map<string, string>) {
  const parsed = new DOMParser().parseFromString(html, 'text/html')
  for (const image of [...parsed.images]) {
    const key = image.getAttribute('data-word-image')
    if (!key) continue
    const url = uploaded.get(key)
    if (!url) throw new Error(`图片 ${key} 尚未上传。`)
    image.removeAttribute('data-word-image')
    image.setAttribute('src', url)
    image.setAttribute('loading', 'lazy')
  }
  return parsed.body.innerHTML
}

export function plainTextFromHtml(html: string) {
  const parsed = new DOMParser().parseFromString(html, 'text/html')
  return (parsed.body.textContent ?? '').replace(/\s+/g, ' ').trim()
}
