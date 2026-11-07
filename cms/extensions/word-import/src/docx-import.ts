import type { ImportedDraft, NewsCategory } from './import-contract'
import { DOCX_LIMITS } from './import-contract'
import { DocxImportError } from './docx-preflight'
import { convertDocxInWorker } from './docx-worker-client'
import { plainTextFromHtml, sanitizeImportedHtml } from './import-html'

const category: NewsCategory = '行业资讯'

function defaultSlug() {
  const date = new Date().toISOString().slice(0, 10).replaceAll('-', '')
  const random = crypto.getRandomValues(new Uint32Array(1))[0].toString(16).slice(0, 6)
  return `news-${date}-${random}`
}

export function extractDocumentTitle(html: string) {
  const parsed = new DOMParser().parseFromString(html, 'text/html')
  // A normal paragraph is body content, not an inferred title. Only a Word
  // Title/Heading 1 converted to h1 may become the editable news title.
  const titleHeading = parsed.querySelector('h1')
  const title = titleHeading?.textContent?.replace(/\s+/g, ' ').trim() ?? ''
  titleHeading?.remove()
  // News pages render their own H1 from `title`; retain later document H1s as
  // H2s so a Word outline remains meaningful without duplicate page H1s.
  for (const heading of [...parsed.body.querySelectorAll('h1')]) {
    const replacement = parsed.createElement('h2')
    for (const child of [...heading.childNodes]) replacement.append(child.cloneNode(true))
    heading.replaceWith(replacement)
  }
  return { title, body: parsed.body.innerHTML }
}

export function composeImportedDraft(rawHtml: string, workerWarnings: string[] = []): ImportedDraft {
  const images: ImportedDraft['images'] = []
  const cleaned = sanitizeImportedHtml(rawHtml, images)
  if (images.length > DOCX_LIMITS.images)
    throw new DocxImportError(`单篇 Word 最多导入 ${DOCX_LIMITS.images} 张图片。`)
  const heading = extractDocumentTitle(cleaned.html)
  const text = plainTextFromHtml(heading.body)
  if (!text) throw new DocxImportError('Word 中没有可导入的正文。')
  const titleWarning = heading.title ? [] : ['未识别到 Word 标题；请在预览中填写标题，首段正文已完整保留。']
  return {
    title: heading.title.slice(0, 200), slug: defaultSlug(), category, summary: text.slice(0, 180), html: heading.body, images,
    warnings: [...new Set([...workerWarnings, ...cleaned.warnings, ...titleWarning].map((value) => value.trim()).filter(Boolean))],
  }
}

export async function importDocx(input: ArrayBuffer, signal?: AbortSignal): Promise<ImportedDraft> {
  const result = await convertDocxInWorker(input, signal)
  return composeImportedDraft(result.html, result.warnings)
}
