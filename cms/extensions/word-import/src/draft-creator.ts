import { NEWS_CATEGORIES, type CreateState, type ImportedDraft, type UploadedImage } from './import-contract'
import { removeTemporaryImages } from './import-html'

export type NewsImportApi = {
  post(path: string, body: unknown): Promise<unknown>
  defaults?: { baseURL?: string }
}

export class DraftCreateError extends Error {
  constructor(message: string, readonly kind: 'failed' | 'unknown', readonly uploaded: string[], readonly uploadedFiles: UploadedImage[]) {
    super(message)
    this.name = 'DraftCreateError'
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

class UncertainWriteResultError extends Error {}
class InvalidFileIdError extends Error {}

function responseId(response: unknown, noun: string, valid: (id: unknown) => boolean) {
  const id = (response as { data?: { data?: { id?: unknown } } })?.data?.data?.id
  if (valid(id)) return id as string | number
  throw new UncertainWriteResultError(`${noun}返回缺少或无效 ID，无法确认写入是否成功。`)
}

function explicitlyRejected(error: unknown) {
  const status = (error as { response?: { status?: unknown } })?.response?.status
  return status === 400 || status === 401 || status === 403 || status === 404 || status === 409 || status === 422
}

function cmsAssetUrl(api: NewsImportApi, id: string) {
  const configured = api.defaults?.baseURL || document.querySelector('base')?.href || window.location.origin
  const base = new URL(configured, window.location.origin)
  if (base.origin !== window.location.origin) throw new Error('CMS 文件 API 必须与当前后台同源。')
  const directory = new URL(base.pathname.endsWith('/') ? base.pathname : `${base.pathname}/`, window.location.origin)
  return new URL(`assets/${encodeURIComponent(id)}`, directory).href
}

function validateDraft(draft: ImportedDraft) {
  if (!draft.title || draft.title.length > 200) throw new Error('标题不能为空且不得超过 200 字。')
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(draft.slug)) throw new Error('URL 标识只能使用小写字母、数字和连字符。')
  if (!NEWS_CATEGORIES.includes(draft.category)) throw new Error('请选择有效的新闻分类。')
  if (!draft.summary || draft.summary.length > 500) throw new Error('摘要不能为空且不得超过 500 字。')
}

export async function createNewsDraft(api: NewsImportApi, draft: ImportedDraft, onState: (state: CreateState) => void) {
  const uploads = new Map<string, string>()
  const uploaded: UploadedImage[] = []
  const uploadedIds = () => uploaded.map((file) => file.id)
  try {
    validateDraft(draft)
    for (const image of draft.images) {
      onState({ kind: 'uploading', uploaded: uploadedIds() })
      const body = new FormData()
      const fileBytes = new Uint8Array(image.bytes.byteLength)
      fileBytes.set(image.bytes)
      body.append('file', new File([fileBytes.buffer], image.filename, { type: image.contentType }))
      body.append('title', image.filename)
      try {
        const fileResponse = await api.post('/files', body)
        const rawId = (fileResponse as { data?: { data?: { id?: unknown } } })?.data?.data?.id
        if (!(typeof rawId === 'string' && UUID.test(rawId))) throw new InvalidFileIdError('图片上传未返回有效的 Directus 文件 UUID。')
        const id = rawId
        const url = cmsAssetUrl(api, id)
        uploads.set(image.key, url)
        uploaded.push({ id, url })
      } catch (error) {
        if (explicitlyRejected(error)) throw new DraftCreateError('图片上传被 CMS 明确拒绝，未继续创建新闻草稿。', 'failed', uploadedIds(), uploaded)
        throw new DraftCreateError('图片上传请求结果无法确认。为避免重复文件或文章，当前导入已锁定；请按下方已成功文件和标题在 CMS 中检查。', 'unknown', uploadedIds(), uploaded)
      }
    }
    onState({ kind: 'creating', uploaded: uploadedIds() })
    try {
      return responseId(await api.post('/items/news', {
        status: 'draft', title: draft.title, slug: draft.slug, category: draft.category, summary: draft.summary,
        content: removeTemporaryImages(draft.html, uploads), published_at: null,
      }), '草稿创建', (value) => (typeof value === 'number' && Number.isSafeInteger(value) && value > 0) || (typeof value === 'string' && UUID.test(value)))
    } catch (error) {
      if (explicitlyRejected(error)) throw new DraftCreateError('新闻草稿被 CMS 明确拒绝，未显示为成功。', 'failed', uploadedIds(), uploaded)
      throw new DraftCreateError('创建请求未得到可确认结果。为避免重复文章，当前导入已锁定；请按标题在新闻草稿中检查是否已创建。', 'unknown', uploadedIds(), uploaded)
    }
  } catch (error) {
    if (error instanceof DraftCreateError) throw error
    throw new DraftCreateError(error instanceof Error ? `开始创建草稿失败：${error.message}` : '开始创建草稿失败。', 'failed', uploadedIds(), uploaded)
  }
}
