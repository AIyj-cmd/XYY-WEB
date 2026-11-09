import type { ImportedImage } from './import-contract'

const allowedTags = new Set([
  'p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'a', 'strong', 'em', 'br', 'img',
])
const imageTypes = new Map<string, ImportedImage['contentType']>([
  ['image/jpeg', 'image/jpeg'], ['image/jpg', 'image/jpeg'], ['image/png', 'image/png'], ['image/gif', 'image/gif'], ['image/webp', 'image/webp'],
])
const MAX_TABLE_SPAN = 100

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

function readTableSpan(cell: HTMLTableCellElement, attribute: 'colspan' | 'rowspan') {
  const raw = cell.getAttribute(attribute)
  if (raw === null) return 1
  if (!/^[1-9]\d*$/.test(raw)) throw new Error(`Word 表格包含无效的 ${attribute}，无法安全导入。`)
  const value = Number(raw)
  if (!Number.isSafeInteger(value) || value > MAX_TABLE_SPAN) {
    throw new Error(`Word 表格的 ${attribute} 必须为 1–${MAX_TABLE_SPAN}，无法安全导入。`)
  }
  return value
}

function isOnlyImageLink(node: Node) {
  if (!(node instanceof HTMLAnchorElement)) return false
  return [...node.childNodes].every((child) =>
    child.nodeType === Node.TEXT_NODE ? !(child.textContent ?? '').trim() : child instanceof HTMLImageElement,
  )
}

function isBlockNode(node: Node) {
  if (!(node instanceof HTMLElement)) return false
  return new Set(['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'table', 'img']).has(node.tagName.toLowerCase())
    || isOnlyImageLink(node)
}

function wrapInlineRuns(container: HTMLElement) {
  const children = [...container.childNodes]
  const fragment = document.createDocumentFragment()
  let paragraph: HTMLParagraphElement | undefined
  const generatedParagraphs: HTMLParagraphElement[] = []
  const flush = () => { paragraph = undefined }
  for (const child of children) {
    if (isBlockNode(child)) {
      flush()
      fragment.append(child.cloneNode(true))
      continue
    }
    if (!paragraph) {
      paragraph = document.createElement('p')
      generatedParagraphs.push(paragraph)
      fragment.append(paragraph)
    }
    paragraph.append(child.cloneNode(true))
  }
  if (!fragment.childNodes.length) fragment.append(document.createElement('p'))
  for (const generated of generatedParagraphs) {
    if ([...generated.childNodes].every((child) => child.nodeType === Node.TEXT_NODE && !(child.textContent ?? '').trim())) {
      generated.replaceChildren()
    }
  }
  container.replaceChildren(fragment)
}

function splitParagraphImages(paragraph: HTMLParagraphElement) {
  const hasMeaningfulContent = (fragment: DocumentFragment) => {
    if (fragment.textContent?.trim()) return true
    return [...fragment.childNodes].some((child) => child.nodeType !== Node.TEXT_NODE)
  }
  const candidate = () => {
    for (const image of [...paragraph.querySelectorAll('img')]) {
      const link = image.closest('a')
      if (link && paragraph.contains(link) && isOnlyImageLink(link)) return link
      return image
    }
    return undefined
  }
  const image = candidate()
  if (!image) return

  const range = document.createRange()
  range.setStart(paragraph, 0)
  range.setEndBefore(image)
  const before = range.cloneContents()
  range.setStartAfter(image)
  range.setEnd(paragraph, paragraph.childNodes.length)
  const after = range.cloneContents()
  const replacement = document.createDocumentFragment()
  if (hasMeaningfulContent(before)) {
    const beforeParagraph = paragraph.cloneNode(false) as HTMLParagraphElement
    beforeParagraph.append(before)
    replacement.append(beforeParagraph)
  }
  replacement.append(image.cloneNode(true))
  if (hasMeaningfulContent(after)) {
    const afterParagraph = paragraph.cloneNode(false) as HTMLParagraphElement
    afterParagraph.append(after)
    replacement.append(afterParagraph)
  }
  paragraph.replaceWith(replacement)
}

type TablePlacement = {
  cell: HTMLTableCellElement
  column: number
  colspan: number
  rowspan: number
}

function tableGrid(rows: HTMLTableRowElement[]) {
  let carried = new Map<number, number>()
  const layouts: TablePlacement[][] = []
  const coverages: Set<number>[] = []
  let columns = 0
  for (const row of rows) {
    const coverage = new Set(carried.keys())
    const placements: TablePlacement[] = []
    const newSpans = new Map<number, number>()
    let column = 0
    for (const cell of [...row.cells]) {
      while (coverage.has(column)) column += 1
      const colspan = readTableSpan(cell, 'colspan')
      const rowspan = readTableSpan(cell, 'rowspan')
      for (let offset = 0; offset < colspan; offset += 1) {
        if (coverage.has(column + offset)) throw new Error('Word 表格的合并单元格发生重叠，无法安全导入。')
        coverage.add(column + offset)
        if (rowspan > 1) newSpans.set(column + offset, rowspan - 1)
      }
      placements.push({ cell, column, colspan, rowspan })
      column += colspan
    }
    columns = Math.max(columns, ...[...coverage].map((coveredColumn) => coveredColumn + 1), 0)
    layouts.push(placements)
    coverages.push(coverage)
    const next = new Map<number, number>()
    for (const [occupiedColumn, remaining] of carried) {
      if (remaining > 1) next.set(occupiedColumn, remaining - 1)
    }
    for (const [occupiedColumn, remaining] of newSpans) next.set(occupiedColumn, remaining)
    carried = next
  }
  if (!columns) return { columns: 0, layouts }
  if (coverages.some((coverage) => coverage.size !== columns)) {
    throw new Error('Word 表格各行的有效列数不一致，无法安全导入。')
  }
  return { columns, layouts }
}

function canonicalizeTable(table: HTMLTableElement) {
  const rows = [...table.rows]
  if (!rows.length) {
    const replacement = document.createElement('p')
    replacement.textContent = '（空表格）'
    table.replaceWith(replacement)
    return false
  }
  const { columns, layouts } = tableGrid(rows)
  if (!columns) {
    const replacement = document.createElement('p')
    replacement.textContent = '（空表格）'
    table.replaceWith(replacement)
    return false
  }
  const normalized = document.createElement('table')
  normalized.style.minWidth = `${columns * 25}px`
  const colgroup = document.createElement('colgroup')
  for (let index = 0; index < columns; index += 1) {
    const col = document.createElement('col')
    col.style.minWidth = '25px'
    colgroup.append(col)
  }
  normalized.append(colgroup)
  const body = document.createElement('tbody')
  for (const placements of layouts) {
    const normalizedRow = document.createElement('tr')
    for (const placement of placements) {
      const normalizedCell = document.createElement(placement.cell.tagName.toLowerCase())
      normalizedCell.setAttribute('colspan', String(placement.colspan))
      normalizedCell.setAttribute('rowspan', String(placement.rowspan))
      for (const child of [...placement.cell.childNodes]) normalizedCell.append(child.cloneNode(true))
      wrapInlineRuns(normalizedCell)
      normalizedRow.append(normalizedCell)
    }
    body.append(normalizedRow)
  }
  normalized.append(body)
  table.replaceWith(normalized)
  return true
}

/**
 * Directus 12.5's rich-text interface checks the stored HTML by parsing and
 * serializing it through its Tiptap schema. These are its canonical forms for
 * list items, block images and resizable tables, so opening an imported draft
 * does not immediately put the field into its read-only normalization warning.
 */
export function normalizeForDirectusRichTextHtml(html: string) {
  const parsed = new DOMParser().parseFromString(html, 'text/html')
  let paragraphWithImage = parsed.body.querySelector('p img')?.closest('p')
  while (paragraphWithImage) {
    splitParagraphImages(paragraphWithImage)
    paragraphWithImage = parsed.body.querySelector('p img')?.closest('p')
  }
  for (const listItem of [...parsed.body.querySelectorAll('li')]) wrapInlineRuns(listItem)
  let tableCount = 0
  for (const table of [...parsed.body.querySelectorAll('table')].reverse()) {
    if (canonicalizeTable(table)) tableCount += 1
  }
  return { html: parsed.body.innerHTML, tableCount }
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
    if (tag === 'td' || tag === 'th') {
      const sourceCell = node as HTMLTableCellElement
      const colspan = readTableSpan(sourceCell, 'colspan')
      const rowspan = readTableSpan(sourceCell, 'rowspan')
      if (sourceCell.hasAttribute('colspan')) element.setAttribute('colspan', String(colspan))
      if (sourceCell.hasAttribute('rowspan')) element.setAttribute('rowspan', String(rowspan))
    }
    if (tag === 'a') {
      const href = safeUrl(node.getAttribute('href') ?? '')
      if (!href) {
        warnings.push('已移除不安全链接地址。')
        for (const child of [...node.childNodes]) visit(child, parent)
        return
      }
      element.setAttribute('rel', 'noopener noreferrer nofollow')
      element.setAttribute('href', href)
    }
    for (const child of [...node.childNodes]) visit(child, element)
    parent.append(element)
  }
  for (const node of [...parsed.body.childNodes]) visit(node, output)
  const normalized = normalizeForDirectusRichTextHtml(output.innerHTML)
  if (normalized.tableCount) warnings.push(`已规范化 ${normalized.tableCount} 个表格以兼容 Directus 编辑器；预览即为保存后的可编辑格式。`)
  return { html: normalized.html, warnings: [...new Set(warnings)] }
}

export function removeTemporaryImages(html: string, uploaded: Map<string, string>) {
  const parsed = new DOMParser().parseFromString(html, 'text/html')
  for (const image of [...parsed.images]) {
    const key = image.getAttribute('data-word-image')
    if (!key) continue
    const url = uploaded.get(key)
    if (!url) throw new Error(`图片 ${key} 尚未上传。`)
    const replacement = parsed.createElement('img')
    replacement.setAttribute('src', url)
    const alt = image.getAttribute('alt')
    if (alt) replacement.setAttribute('alt', alt)
    replacement.setAttribute('loading', 'lazy')
    image.replaceWith(replacement)
  }
  return normalizeForDirectusRichTextHtml(parsed.body.innerHTML).html
}

export function plainTextFromHtml(html: string) {
  const parsed = new DOMParser().parseFromString(html, 'text/html')
  return (parsed.body.textContent ?? '').replace(/\s+/g, ' ').trim()
}
