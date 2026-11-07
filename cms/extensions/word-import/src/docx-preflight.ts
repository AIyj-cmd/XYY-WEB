import JSZip from 'jszip'
import { DOCX_LIMITS } from './import-contract'

export class DocxImportError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DocxImportError'
  }
}

const readU16 = (view: DataView, offset: number) => view.getUint16(offset, true)
const readU32 = (view: DataView, offset: number) => view.getUint32(offset, true)

function endOfCentralDirectory(view: DataView) {
  for (let offset = Math.max(0, view.byteLength - 65_557); offset <= view.byteLength - 22; offset += 1) {
    if (readU32(view, offset) === 0x06054b50) return offset
  }
  return -1
}

/** Inspects ZIP metadata before any entry is expanded. */
export function inspectZip(bytes: Uint8Array) {
  if (bytes.byteLength < 22) throw new DocxImportError('文件不是有效的 DOCX 压缩包。')
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  const end = endOfCentralDirectory(view)
  if (end < 0) throw new DocxImportError('文件缺少 DOCX 压缩目录。')
  const entries = readU16(view, end + 10)
  const directorySize = readU32(view, end + 12)
  const directoryOffset = readU32(view, end + 16)
  if (entries === 0xffff || directoryOffset === 0xffffffff || directorySize === 0xffffffff)
    throw new DocxImportError('不接受 ZIP64 或分卷 DOCX 文件。')
  if (entries === 0 || entries > DOCX_LIMITS.entries)
    throw new DocxImportError(`DOCX 文件条目必须为 1–${DOCX_LIMITS.entries} 个。`)
  if (directoryOffset + directorySize > bytes.byteLength)
    throw new DocxImportError('DOCX 压缩目录损坏。')

  let offset = directoryOffset
  let expandedBytes = 0
  const names: string[] = []
  const decoder = new TextDecoder()
  for (let index = 0; index < entries; index += 1) {
    if (offset + 46 > bytes.byteLength || readU32(view, offset) !== 0x02014b50)
      throw new DocxImportError('DOCX 压缩目录条目损坏。')
    const flags = readU16(view, offset + 8)
    const compressed = readU32(view, offset + 20)
    const expanded = readU32(view, offset + 24)
    const nameLength = readU16(view, offset + 28)
    const extraLength = readU16(view, offset + 30)
    const commentLength = readU16(view, offset + 32)
    const endOfName = offset + 46 + nameLength
    if (endOfName > bytes.byteLength) throw new DocxImportError('DOCX 文件名目录损坏。')
    if (flags & 0x1) throw new DocxImportError('不接受加密 DOCX 文件。')
    if (expanded > DOCX_LIMITS.expandedBytes || (compressed === 0 && expanded > 0))
      throw new DocxImportError('DOCX 中存在超出限制的压缩条目。')
    if (compressed > 0 && expanded / compressed > DOCX_LIMITS.compressionRatio)
      throw new DocxImportError('DOCX 压缩比例异常，已拒绝导入。')
    expandedBytes += expanded
    if (expandedBytes > DOCX_LIMITS.expandedBytes)
      throw new DocxImportError('DOCX 展开后的总大小超过限制。')
    names.push(decoder.decode(bytes.slice(offset + 46, endOfName)))
    offset = endOfName + extraLength + commentLength
  }
  if (!names.includes('[Content_Types].xml') || !names.includes('word/document.xml'))
    throw new DocxImportError('文件不是 Word DOCX 文档。')
  if (names.some((name) => /(^|\/)vbaProject\.bin$/i.test(name)))
    throw new DocxImportError('不接受包含宏的 Word 文件。')
  return { entries, expandedBytes, names }
}

function expandBounded(entry: JSZip.JSZipObject, remaining: number) {
  return new Promise<Uint8Array>((resolve, reject) => {
    const chunks: Uint8Array[] = []
    let length = 0
    // JSZip exposes this streaming API at runtime but omits it from its public
    // TypeScript declarations. Keeping the narrow private shape here avoids
    // falling back to unbounded `async('uint8array')` expansion.
    const stream = (entry as unknown as {
      internalStream(type: 'uint8array'): {
        on(event: 'data', callback: (chunk: Uint8Array) => void): void
        on(event: 'error', callback: () => void): void
        on(event: 'end', callback: () => void): void
        pause(): void
        resume(): void
      }
    }).internalStream('uint8array')
    stream.on('data', (chunk: Uint8Array) => {
      length += chunk.byteLength
      if (length > remaining) {
        stream.pause()
        reject(new DocxImportError('DOCX 展开后的数据超过限制。'))
        return
      }
      chunks.push(chunk)
    })
    stream.on('error', () => reject(new DocxImportError('DOCX 文件展开失败。')))
    stream.on('end', () => {
      const merged = new Uint8Array(length)
      let offset = 0
      for (const chunk of chunks) {
        merged.set(chunk, offset)
        offset += chunk.byteLength
      }
      resolve(merged)
    })
    stream.resume()
  })
}

/**
 * The central directory is only a preliminary limit. Every non-directory entry
 * is actually decompressed through a bounded stream before conversion.
 */
export async function preflightDocx(input: ArrayBufferLike) {
  const bytes = new Uint8Array(input)
  if (bytes.byteLength === 0 || bytes.byteLength > DOCX_LIMITS.compressedBytes)
    throw new DocxImportError(`DOCX 文件必须为 1–${DOCX_LIMITS.compressedBytes / 1024 / 1024} MB。`)
  const inspection = inspectZip(bytes)
  const zip = await JSZip.loadAsync(bytes, { checkCRC32: false, createFolders: false })
  let expandedRead = 0
  for (const entry of Object.values(zip.files).filter((value) => !value.dir)) {
    const data = await expandBounded(entry, DOCX_LIMITS.expandedBytes - expandedRead)
    expandedRead += data.byteLength
    if (!/\.rels$/i.test(entry.name)) continue
    const xml = new TextDecoder().decode(data)
    const relationships = xml.match(/<Relationship\b[^>]*\/?\s*>/gi) ?? []
    for (const relationship of relationships) {
      const type = relationship.match(/\bType=["']([^"']+)["']/i)?.[1] ?? ''
      const target = relationship.match(/\bTarget=["']([^"']+)["']/i)?.[1] ?? ''
      const mode = relationship.match(/\bTargetMode=["']([^"']+)["']/i)?.[1] ?? ''
      if (!/^External$/i.test(mode)) continue
      // A normal Word hyperlink remains editorial text; it is never fetched. All
      // external images, templates, OLE resources and unsafe schemes are rejected.
      if (!/\/hyperlink$/i.test(type) || !/^https?:\/\//i.test(target))
        throw new DocxImportError('不接受包含外部资源引用的 DOCX 文件。')
    }
  }
  return inspection
}
