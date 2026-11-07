let nextId = 100
let nextAssetId = 1

export const api = {
  defaults: { baseURL: '/cms' },
  async post(path: string, body: unknown) {
    await new Promise((resolve) => window.setTimeout(resolve, 150))
    if (path === '/files') {
      const tail = String(nextAssetId++).padStart(12, '0')
      return { data: { data: { id: `11111111-1111-4111-8111-${tail}` } } }
    }
    if (path === '/items/news') {
      const content = String((body as { content?: unknown }).content ?? '')
      const id = nextId++
      document.body.dataset.createdContent = content
      return { data: { data: { id } } }
    }
    throw new Error(`mock refused ${path}`)
  },
}

export function openRecord(id: string | number) {
  document.body.dataset.createdDraft = String(id)
  window.history.pushState({}, '', new URL(`content/news/${id}`, document.baseURI).pathname)
}
