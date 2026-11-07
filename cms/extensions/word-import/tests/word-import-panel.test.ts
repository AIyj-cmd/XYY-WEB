import { createApp, nextTick } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'

const importDocx = vi.hoisted(() => vi.fn())
vi.mock('../src/docx-import', () => ({ importDocx }))

import WordImportPanel from '../src/word-import-panel.vue'
import { DOCX_LIMITS } from '../src/import-contract'

describe('Word import panel cancellation', () => {
  afterEach(() => {
    importDocx.mockReset()
    vi.unstubAllGlobals()
    document.body.replaceChildren()
  })

  it('mounts a visible cancellation action while parsing and aborts the worker signal', async () => {
    let aborted = false
    importDocx.mockImplementation((_bytes: ArrayBuffer, signal?: AbortSignal) => new Promise((_, reject) => {
      signal?.addEventListener('abort', () => {
        aborted = true
        reject(new Error('cancelled'))
      })
    }))
    const host = document.createElement('div')
    document.body.append(host)
    createApp(WordImportPanel, { api: { post: vi.fn() }, openRecord: vi.fn() }).mount(host)
    const input = host.querySelector('input[type="file"]') as HTMLInputElement
    const file = {
      name: 'article.docx', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', size: 1,
      arrayBuffer: async () => new ArrayBuffer(1),
    } as unknown as File
    Object.defineProperty(input, 'files', { value: [file] })
    input.dispatchEvent(new Event('change'))
    await Promise.resolve()
    await Promise.resolve()
    await nextTick()

    const cancel = [...host.querySelectorAll('button')].find((button) => button.textContent === '取消解析')
    expect(cancel).toBeTruthy()
    cancel?.click()
    await Promise.resolve()
    await nextTick()
    expect(aborted).toBe(true)
    expect(host.textContent).not.toContain('取消解析')
  })

  it('rejects an oversized DOCX before reading it into memory', async () => {
    const read = vi.fn()
    const host = document.createElement('div')
    document.body.append(host)
    createApp(WordImportPanel, { api: { post: vi.fn() }, openRecord: vi.fn() }).mount(host)
    const input = host.querySelector('input[type="file"]') as HTMLInputElement
    const file = {
      name: 'large.docx', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      size: DOCX_LIMITS.compressedBytes + 1, arrayBuffer: read,
    } as unknown as File
    Object.defineProperty(input, 'files', { value: [file] })
    input.dispatchEvent(new Event('change'))
    await nextTick()

    expect(read).not.toHaveBeenCalled()
    expect(host.textContent).toContain('已在读取前拒绝')
  })

  it('aborts an in-progress parse when the panel unmounts', async () => {
    let aborted = false
    importDocx.mockImplementation((_bytes: ArrayBuffer, signal?: AbortSignal) => new Promise((_, reject) => {
      signal?.addEventListener('abort', () => {
        aborted = true
        reject(new Error('cancelled'))
      })
    }))
    const host = document.createElement('div')
    document.body.append(host)
    const app = createApp(WordImportPanel, { api: { post: vi.fn() }, openRecord: vi.fn() })
    app.mount(host)
    const input = host.querySelector('input[type="file"]') as HTMLInputElement
    const file = { name: 'article.docx', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', size: 1, arrayBuffer: async () => new ArrayBuffer(1) } as unknown as File
    Object.defineProperty(input, 'files', { value: [file] })
    input.dispatchEvent(new Event('change'))
    await Promise.resolve()
    app.unmount()
    await Promise.resolve()

    expect(aborted).toBe(true)
  })

  it('renders a local Blob image preview and releases it when cleared', async () => {
    const revoke = vi.fn()
    vi.stubGlobal('URL', { createObjectURL: vi.fn(() => 'blob:preview-image'), revokeObjectURL: revoke })
    importDocx.mockResolvedValue({
      title: '标题', slug: 'word-preview', category: '行业资讯', summary: '摘要',
      html: '<p><img data-word-image="word-image-1" alt="预览图" /></p>',
      images: [{ key: 'word-image-1', bytes: new Uint8Array([137, 80, 78, 71]), contentType: 'image/png', filename: 'image.png', alt: '预览图' }], warnings: [],
    })
    const host = document.createElement('div')
    document.body.append(host)
    createApp(WordImportPanel, { api: { post: vi.fn() }, openRecord: vi.fn() }).mount(host)
    const input = host.querySelector('input[type="file"]') as HTMLInputElement
    const file = { name: 'preview.docx', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', size: 1, arrayBuffer: async () => new ArrayBuffer(1) } as unknown as File
    Object.defineProperty(input, 'files', { value: [file] })
    input.dispatchEvent(new Event('change'))
    await Promise.resolve()
    await Promise.resolve()
    await nextTick()

    expect(host.querySelector('.preview img')?.getAttribute('src')).toBe('blob:preview-image')
    expect(importDocx).toHaveBeenCalled()
    const clear = [...host.querySelectorAll('button')].find((button) => button.textContent === '取消并清除导入')
    clear?.click()
    await nextTick()
    expect(revoke).toHaveBeenCalledWith('blob:preview-image')
  })
})
