<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { DraftCreateError, createNewsDraft } from './draft-creator'
import { importDocx } from './docx-import'
import { DOCX_LIMITS, NEWS_CATEGORIES, type CreateState, type ImportedDraft } from './import-contract'
import { createPreviewHtml } from './preview-html'

type Api = { post(path: string, body: unknown): Promise<unknown> }
const props = defineProps<{ api: Api; openRecord(id: string | number): void }>()
const fileInput = ref<HTMLInputElement>()
const nonce = ref(0)
const busy = ref(false)
const draft = ref<ImportedDraft | null>(null)
const previewHtml = ref('')
const error = ref('')
const status = ref('')
const createState = ref<CreateState>({ kind: 'idle' })
const locked = computed(() => createState.value.kind === 'unknown' || createState.value.kind === 'created')
const parsing = ref(false)
let parseAbort: AbortController | undefined
let revokePreview: (() => void) | undefined

function reset() {
  if (busy.value && !parsing.value) return
  parseAbort?.abort()
  parseAbort = undefined
  revokePreview?.()
  revokePreview = undefined
  nonce.value += 1
  busy.value = false
  parsing.value = false
  draft.value = null
  previewHtml.value = ''
  error.value = ''
  status.value = ''
  createState.value = { kind: 'idle' }
  if (fileInput.value) fileInput.value.value = ''
}

async function choose(file: File | undefined) {
  reset()
  if (!file) return
  if (file.name.toLowerCase().endsWith('.doc')) {
    error.value = '旧版 .doc 不支持，请在 Word 中另存为 .docx 后再导入。'
    return
  }
  if (!file.name.toLowerCase().endsWith('.docx') || file.type === 'application/msword') {
    error.value = '仅支持本机选择的 .docx 文件。'
    return
  }
  if (file.size === 0 || file.size > DOCX_LIMITS.compressedBytes) {
    error.value = `DOCX 文件必须为 1–${DOCX_LIMITS.compressedBytes / 1024 / 1024} MB，已在读取前拒绝。`
    return
  }
  const session = nonce.value
  const controller = new AbortController()
  parseAbort = controller
  busy.value = true
  parsing.value = true
  status.value = '正在本机解析 Word，尚未上传或创建内容。'
  try {
    const parsed = await importDocx(await file.arrayBuffer(), controller.signal)
    if (session !== nonce.value) return
    draft.value = parsed
    const preview = createPreviewHtml(parsed.html, parsed.images)
    revokePreview = preview.revoke
    previewHtml.value = preview.html
    status.value = '导入预览已就绪。确认前不会写入 CMS。'
  } catch (cause) {
    if (session !== nonce.value) return
    error.value = cause instanceof Error ? cause.message : 'Word 导入失败。'
  } finally {
    if (session === nonce.value) {
      busy.value = false
      parsing.value = false
      if (parseAbort === controller) parseAbort = undefined
    }
  }
}

async function create() {
  if (!draft.value || busy.value || locked.value) return
  const session = nonce.value
  busy.value = true
  error.value = ''
  try {
    const id = await createNewsDraft(props.api, draft.value, (next) => {
      if (session === nonce.value) createState.value = next
    })
    if (session !== nonce.value) return
    createState.value = { kind: 'created', id }
    status.value = '草稿已创建，正在打开编辑页面。'
    props.openRecord(id)
  } catch (cause) {
    if (session !== nonce.value) return
    if (cause instanceof DraftCreateError) {
      createState.value = { kind: cause.kind, uploaded: cause.uploaded, uploadedFiles: cause.uploadedFiles, message: cause.message }
      error.value = cause.message
    } else error.value = cause instanceof Error ? cause.message : '创建草稿失败。'
  } finally {
    if (session === nonce.value && createState.value.kind !== 'unknown') busy.value = false
  }
}

onBeforeUnmount(() => {
  parseAbort?.abort()
  revokePreview?.()
  nonce.value += 1
})
</script>

<template>
  <div class="word-import">
    <p class="intro">选择本机 .docx，检查转换结果后创建中文新闻草稿。解析和取消不会上传文件或写入 CMS。</p>
    <label class="picker"><span>选择 Word 文件</span><input ref="fileInput" type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" :disabled="busy || locked" @change="choose(($event.target as HTMLInputElement).files?.[0])" /></label>
    <p v-if="status" class="status" role="status">{{ status }}</p>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <button v-if="parsing" type="button" class="cancel-parse" @click="reset">取消解析</button>
    <section v-if="draft" class="review" aria-label="导入预览">
      <label>标题 <input v-model.trim="draft.title" maxlength="200" :disabled="busy || locked" /></label>
      <label>URL 标识 <input v-model.trim="draft.slug" pattern="[a-z0-9]+(?:-[a-z0-9]+)*" :disabled="busy || locked" /></label>
      <label>分类 <select v-model="draft.category" :disabled="busy || locked"><option v-for="category in NEWS_CATEGORIES" :key="category" :value="category">{{ category }}</option></select></label>
      <label>摘要 <textarea v-model.trim="draft.summary" maxlength="500" :disabled="busy || locked" /></label>
      <p>已识别 {{ draft.images.length }} 张图片；创建草稿时才会上传。</p>
      <ul v-if="draft.warnings.length" class="warnings"><li v-for="warning in draft.warnings" :key="warning">{{ warning }}</li></ul>
      <details><summary>查看将进入正文的内容</summary><div class="preview" v-html="previewHtml" /></details>
      <div v-if="createState.kind === 'unknown' || createState.kind === 'failed'" class="upload-result"><p>已成功上传图片：{{ createState.uploaded.length }}。{{ createState.kind === 'unknown' ? '存在结果未知的写请求；不要再次提交，请按标题和下列文件在 CMS 中检查。' : 'CMS 已明确拒绝本次操作；可修正后新选文件再试。' }}</p><ul v-if="createState.uploadedFiles.length"><li v-for="file in createState.uploadedFiles" :key="file.id"><a :href="file.url" target="_blank" rel="noopener noreferrer">{{ file.id }}</a></li></ul></div>
      <div class="actions"><button type="button" :disabled="busy || locked || !draft.title || !draft.slug || !draft.summary" @click="create">{{ busy ? '处理中…' : '确认创建草稿' }}</button><button type="button" :disabled="busy || locked" @click="reset">取消并清除导入</button></div>
    </section>
  </div>
</template>

<style scoped>
.word-import { max-width: 800px; min-width: 0; display: grid; gap: 16px; box-sizing: border-box; }
.word-import :deep(*) { box-sizing: border-box; }
.intro, .status { color: var(--theme--foreground-subdued, #586070); }
.picker, .review { min-width: 0; display: grid; gap: 12px; padding: 20px; border: 1px solid var(--theme--border-color, #c8cdd8); border-radius: var(--theme--border-radius, 8px); }
.review label { display: grid; gap: 6px; font-weight: 600; }
input, select, textarea { width: 100%; min-height: 40px; padding: 8px; border: 1px solid var(--theme--border-color, #c8cdd8); border-radius: 6px; color: inherit; background: var(--theme--background, white); }
textarea { min-height: 96px; resize: vertical; }.error { color: var(--theme--danger, #b91c1c); }.warnings { color: var(--theme--warning, #9a6700); }.upload-result { overflow-wrap: anywhere; }
.preview { max-width: 100%; padding: 16px; border: 1px dashed var(--theme--border-color, #c8cdd8); overflow-x: auto; overflow-wrap: anywhere; }.preview :deep(img) { max-width: 100%; height: auto; }.preview :deep(table) { min-width: max-content; }
.actions { display: flex; flex-wrap: wrap; gap: 12px; }button { min-height: 40px; padding: 0 16px; border: 0; border-radius: 6px; color: white; background: var(--theme--primary, #2563eb); cursor: pointer; }button + button { color: inherit; background: #e5e7eb; }button:disabled { cursor: not-allowed; opacity: .6; }
@media (max-width: 480px) { .picker, .review { padding: 14px; }.actions button { width: 100%; } }
</style>
