import { afterEach, describe, expect, it, vi } from 'vitest'
import { convertDocxInWorker } from '../src/docx-worker-client'
import { DOCX_LIMITS } from '../src/import-contract'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('Luna Worker lifecycle boundaries', () => {
  it('terminates a hanging Worker and exposes the timeout', async () => {
    vi.useFakeTimers()
    let terminated = false
    vi.stubGlobal('Worker', class {
      addEventListener() {}
      postMessage() {}
      terminate() { terminated = true }
    })
    const pending = convertDocxInWorker(new ArrayBuffer(8))
    const assertion = expect(pending).rejects.toThrow('Word 转换超过 10 秒')
    await vi.advanceTimersByTimeAsync(DOCX_LIMITS.conversionMs)
    await assertion
    expect(terminated).toBe(true)
  })

  it('aborts and terminates the Worker before any response can arrive', async () => {
    let terminated = false
    vi.stubGlobal('Worker', class {
      addEventListener() {}
      postMessage() {}
      terminate() { terminated = true }
    })
    const controller = new AbortController()
    const pending = convertDocxInWorker(new ArrayBuffer(8), controller.signal)
    controller.abort()
    await expect(pending).rejects.toThrow('已取消')
    expect(terminated).toBe(true)
  })
})
