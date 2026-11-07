import { createApp, nextTick, type App } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'

const importDocx = vi.hoisted(() => vi.fn())
vi.mock('../src/docx-import', () => ({ importDocx }))

import WordImportPanel from '../src/word-import-panel.vue'

const assetId = '11111111-1111-4111-8111-111111111111'
const image = (key: string) => ({
  key,
  bytes: new Uint8Array([137, 80, 78, 71]),
  contentType: 'image/png',
  filename: `${key}.png`,
  alt: '',
})

function importedDraft(images = [image('word-image-1')]) {
  return {
    title: '用户可见契约标题',
    slug: 'visible-ui-contract',
    category: '行业资讯' as const,
    summary: '用户可见契约摘要',
    html: `<p>正文</p>${images.map(({ key }) => `<img data-word-image="${key}">`).join('')}`,
    images,
    warnings: [],
  }
}

async function chooseFile(host: HTMLElement) {
  const input = host.querySelector('input[type="file"]') as HTMLInputElement
  const file = {
    name: 'article.docx',
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    size: 1,
    arrayBuffer: async () => new ArrayBuffer(1),
  } as unknown as File
  Object.defineProperty(input, 'files', { configurable: true, value: [file] })
  input.dispatchEvent(new Event('change'))
  await Promise.resolve()
  await nextTick()
  return input
}

describe('Luna final visible UI contract', () => {
  let app: App<Element> | undefined

  afterEach(() => {
    app?.unmount()
    app = undefined
    importDocx.mockReset()
    vi.unstubAllGlobals()
    document.body.replaceChildren()
  })

  it('locks an unknown 503 result, disables retry controls, and prevents duplicate POSTs', async () => {
    importDocx.mockResolvedValue(importedDraft())
    const calls: string[] = []
    const post = vi.fn(async (path: string) => {
      calls.push(path)
      if (path === '/files') return { data: { data: { id: assetId } } }
      await new Promise((resolve) => setTimeout(resolve, 20))
      throw { response: { status: 503 } }
    })
    const host = document.createElement('div')
    document.body.append(host)
    app = createApp(WordImportPanel, {
      api: { post, defaults: { baseURL: '/cms' } },
      openRecord: vi.fn(),
    })
    app.mount(host)
    await chooseFile(host)

    const create = [...host.querySelectorAll('button')].find(
      (button) => button.textContent === '确认创建草稿'
    )
    expect(create).toBeTruthy()
    create?.click()
    create?.click()
    await nextTick()
    expect((create as HTMLButtonElement).disabled).toBe(true)
    await new Promise((resolve) => setTimeout(resolve, 40))
    await nextTick()

    expect(calls).toEqual(['/files', '/items/news'])
    expect(host.textContent).toContain('结果未知')
    expect((host.querySelector('input[type="file"]') as HTMLInputElement).disabled).toBe(true)
    expect([...host.querySelectorAll('button')].every((button) => button.disabled)).toBe(true)
  })

  it('shows the uploaded file ID and CMS asset URL after an explicit partial rejection', async () => {
    const images = [image('word-image-1'), image('word-image-2')]
    importDocx.mockResolvedValue(importedDraft(images))
    const post = vi.fn(async (path: string) => {
      if (path === '/files' && post.mock.calls.length === 1)
        return { data: { data: { id: assetId } } }
      throw { response: { status: 403 } }
    })
    const host = document.createElement('div')
    document.body.append(host)
    app = createApp(WordImportPanel, {
      api: { post, defaults: { baseURL: '/cms' } },
      openRecord: vi.fn(),
    })
    app.mount(host)
    await chooseFile(host)
    const create = [...host.querySelectorAll('button')].find(
      (button) => button.textContent === '确认创建草稿'
    )
    create?.click()
    await new Promise((resolve) => setTimeout(resolve, 30))
    await nextTick()

    expect(host.textContent).toContain('已成功上传图片：1')
    expect(host.textContent).toContain(assetId)
    expect([...host.querySelectorAll('a')].map((link) => link.href)).toContain(
      `${window.location.origin}/cms/assets/${assetId}`
    )
    expect(post.mock.calls.map(([path]) => path)).toEqual(['/files', '/files'])
  })
})
