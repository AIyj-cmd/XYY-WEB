/// <reference lib="webworker" />
import mammoth from 'mammoth/mammoth.browser'
import { preflightDocx } from './docx-preflight'
import { WORD_STYLE_MAP } from './docx-style-map'
import { createLimitedImageConverter } from './docx-image-converter'

type Request = { id: number; arrayBuffer: ArrayBuffer }
type Result = { id: number; html?: string; warnings?: string[]; error?: string }

const worker = self as unknown as DedicatedWorkerGlobalScope

worker.addEventListener('message', async (event: MessageEvent<Request>) => {
  try {
    await preflightDocx(event.data.arrayBuffer)
    const imageConverter = createLimitedImageConverter(mammoth.images)
    const result = await mammoth.convertToHtml(
      { arrayBuffer: event.data.arrayBuffer },
      // Never accept a style map embedded in an untrusted document.
      { includeEmbeddedStyleMap: false, styleMap: WORD_STYLE_MAP, convertImage: imageConverter.convertImage }
    )
    imageConverter.assertWithinBounds()
    const response: Result = {
      id: event.data.id,
      html: result.value,
      warnings: result.messages.map((message: { message: string }) => message.message),
    }
    worker.postMessage(response)
  } catch (error) {
    worker.postMessage({ id: event.data.id, error: error instanceof Error ? error.message : 'Word 转换失败。' } satisfies Result)
  }
})
