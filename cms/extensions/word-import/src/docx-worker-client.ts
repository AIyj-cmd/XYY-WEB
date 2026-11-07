import { DOCX_LIMITS } from './import-contract'
import { DocxImportError } from './docx-preflight'
import { DOCX_WORKER_SOURCE } from './generated/docx-worker-source'

type WorkerResponse = { id: number; html?: string; warnings?: string[]; error?: string }

/**
 * The Worker is embedded in the Directus module bundle. Directus only serves
 * registered Rollup chunks, so a sibling static worker file is not reliable.
 * Terminating this Blob Worker stops CPU work as well as the timer.
 */
export function convertDocxInWorker(input: ArrayBuffer, signal?: AbortSignal) {
  return new Promise<{ html: string; warnings: string[] }>((resolve, reject) => {
    let worker: Worker | undefined
    let workerUrl: string | undefined
    let settled = false
    const finish = () => {
      if (settled) return
      settled = true
      window.clearTimeout(timer)
      worker?.terminate()
      if (workerUrl) URL.revokeObjectURL(workerUrl)
      signal?.removeEventListener('abort', abort)
    }
    const abort = () => {
      finish()
      reject(new DocxImportError('已取消 Word 解析。'))
    }
    try {
      workerUrl = URL.createObjectURL(new Blob([DOCX_WORKER_SOURCE], { type: 'text/javascript' }))
      worker = new Worker(workerUrl)
    } catch {
      if (workerUrl) URL.revokeObjectURL(workerUrl)
      reject(new DocxImportError('浏览器安全策略阻止了 Word 解析工作线程；请联系管理员检查 CMS 的 worker CSP 设置。'))
      return
    }
    const id = crypto.getRandomValues(new Uint32Array(1))[0]
    const timer = window.setTimeout(() => {
      finish()
      reject(new DocxImportError(`Word 转换超过 ${DOCX_LIMITS.conversionMs / 1000} 秒，已停止。`))
    }, DOCX_LIMITS.conversionMs)
    if (signal?.aborted) {
      abort()
      return
    }
    signal?.addEventListener('abort', abort, { once: true })
    worker.addEventListener('message', (event: MessageEvent<WorkerResponse>) => {
      if (event.data.id !== id) return
      finish()
      if (event.data.error || !event.data.html) {
        reject(new DocxImportError(event.data.error || 'Word 没有返回可导入正文。'))
        return
      }
      resolve({ html: event.data.html, warnings: event.data.warnings ?? [] })
    })
    worker.addEventListener('error', () => {
      finish()
      reject(new DocxImportError('Word 解析工作线程未能启动；请联系管理员检查 CMS 的 worker CSP 设置。'))
    })
    worker.postMessage({ id, arrayBuffer: input }, [input])
  })
}
