import { afterEach, expect, it } from 'vitest'
import { execFile } from 'node:child_process'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { promisify } from 'node:util'
import { summarize } from '../../scripts/lib/perf-report.mjs'

const execute = promisify(execFile)
let server: Server
let directory: string
afterEach(async () => {
  if (server) {
    server.closeAllConnections()
    await new Promise<void>((resolve) => server.close(() => resolve()))
  }
  if (directory) {
    await rm(directory, { recursive: true })
    directory = ''
  }
})

it('writes failed CLI evidence and exits nonzero without hiding the successful page samples', async () => {
  server = createServer((request, response) => {
    response.statusCode = request.url === '/missing' ? 404 : 200
    response.setHeader('Content-Type', 'text/html')
    response.end('<p>fixture</p>')
  })
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  directory = await mkdtemp(join(tmpdir(), 'xyy-perf-cli-'))
  const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  await expect(
    execute(process.execPath, [
      resolve('scripts/perf-baseline.mjs'),
      '--origin',
      origin,
      '--output',
      directory,
      '--path',
      '/',
      '--path',
      '/missing',
      '--source-commit',
      'fixture',
      '--environment',
      'unit-http-fixture',
    ])
  ).rejects.toMatchObject({ code: 1 })
  const report = JSON.parse(await readFile(join(directory, 'report.json'), 'utf8'))
  expect(report.summary.all).toMatchObject({ samples: 6, successful: 3, failed: 3 })
  expect(report.metadata).toMatchObject({
    sourceCommit: 'fixture',
    environment: 'unit-http-fixture',
  })
  expect(report.metadata.firstRequest).toContain('not proof of a cold process')
  expect(
    report.samples.some(
      (sample: { url: string; status: number }) =>
        sample.url.endsWith('/missing') && sample.status === 404
    )
  ).toBe(true)
})

it('reports median and P95 of successful samples while keeping timeout totals and failure rate', () => {
  const samples = [10, 20, 30, 40].map((ttfbMs) => ({ ttfbMs, totalMs: ttfbMs + 5, error: null }))
  const result = summarize([...samples, { ttfbMs: null, totalMs: 15000, error: 'timeout' }])
  expect(result).toMatchObject({
    ttfbMedianMs: 25,
    ttfbP95Ms: 40,
    failureRate: 0.2,
    totalMaxMs: 15000,
  })
})
