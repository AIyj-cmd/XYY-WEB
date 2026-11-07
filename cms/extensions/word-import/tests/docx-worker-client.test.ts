import { describe, expect, it, vi } from 'vitest'
import { convertDocxInWorker } from '../src/docx-worker-client'

describe('DOCX worker client', () => {
  it('shows a visible error when CSP or browser policy blocks worker creation', async () => {
    const original = globalThis.Worker
    vi.stubGlobal('Worker', class { constructor() { throw new Error('CSP') } })
    await expect(convertDocxInWorker(new ArrayBuffer(8))).rejects.toThrow('worker CSP')
    vi.stubGlobal('Worker', original)
  })
})
