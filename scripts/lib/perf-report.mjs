import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { measureUrl, targetUrl, validateOrigin } from './perf-http.mjs'
import { discoverPages } from './perf-sitemap.mjs'

function percentile(values, fraction) {
  if (!values.length) return null
  const sorted = [...values].sort((a, b) => a - b)
  if (fraction === 0.5 && sorted.length % 2 === 0) {
    return (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
  }
  return sorted[Math.max(0, Math.ceil(sorted.length * fraction) - 1)]
}

export function summarize(samples) {
  const successful = samples.filter((sample) => !sample.error)
  const times = successful.map((sample) => sample.ttfbMs)
  return {
    samples: samples.length,
    successful: successful.length,
    failed: samples.length - successful.length,
    failureRate: samples.length ? (samples.length - successful.length) / samples.length : null,
    ttfbMedianMs: percentile(times, 0.5),
    ttfbP95Ms: percentile(times, 0.95),
    ttfbMaxMs: times.length ? Math.max(...times) : null,
    totalMedianMs: percentile(
      successful.map((sample) => sample.totalMs),
      0.5
    ),
    totalMaxMs: samples.length ? Math.max(...samples.map((sample) => sample.totalMs)) : null,
  }
}

export async function runBaseline(options) {
  const {
    origin,
    repeats = 3,
    concurrency = 1,
    timeoutMs = 15_000,
    encoding = 'identity',
  } = options
  validateOrigin(origin, options.allowPublic)
  const report = {
    schemaVersion: 1,
    measuredAt: new Date().toISOString(),
    metadata: {
      origin,
      sitemap: options.paths?.length ? null : options.sitemap || '/sitemap.xml',
      sitemapOrigin: options.sitemapOrigin || origin,
      repeats,
      concurrency,
      timeoutMs,
      encoding,
      environment: options.environment || 'unspecified',
      sourceCommit: options.sourceCommit || null,
      timing:
        'ttfbMs measures receipt of response headers; totalMs includes full body and decoding',
      connection: 'new connection per request; no redirect, retry, cookie or resource loading',
      firstRequest: 'first-in-run per URL; not proof of a cold process, CMS or OS cache',
      byteUnits: 'encodedBytes=response body bytes on wire; decodedBytes=decompressed body bytes',
    },
    errors: [],
  }
  let pages = []
  try {
    pages = options.paths?.length
      ? [...new Set(options.paths.map((path) => targetUrl(path, origin, options.sitemapOrigin)))]
      : await discoverPages({ ...options, timeoutMs })
  } catch (error) {
    report.errors.push(String(error.message || error))
  }
  let cursor = 0
  /** @type {Array<Array<Awaited<ReturnType<typeof measureUrl>> & {attempt: number, phase: string}>>} */
  const groups = Array.from({ length: pages.length }, () => [])
  await Promise.all(
    Array.from({ length: Math.min(concurrency, pages.length) }, async () => {
      while (cursor < pages.length) {
        const index = cursor++
        for (let attempt = 1; attempt <= repeats; attempt++) {
          const sample = await measureUrl(pages[index], { timeoutMs, encoding })
          delete sample.body
          groups[index].push({ ...sample, attempt, phase: attempt === 1 ? 'first' : 'warm' })
        }
      }
    })
  )
  const samples = groups.flat()
  const summary = {
    pageCount: pages.length,
    all: summarize(samples),
    first: summarize(samples.filter((sample) => sample.phase === 'first')),
    warm: summarize(samples.filter((sample) => sample.phase === 'warm')),
    pages: pages.map((url, index) => ({ url, ...summarize(groups[index]) })),
  }
  return { ...report, samples, summary }
}

export async function writeReport(report, directory) {
  const columns = [
    'url',
    'attempt',
    'phase',
    'status',
    'ttfbMs',
    'totalMs',
    'encodedBytes',
    'decodedBytes',
    'htmlBytes',
    'contentType',
    'contentEncoding',
    'pageCache',
    'error',
  ]
  const csv = [columns, ...report.samples.map((sample) => columns.map((name) => sample[name]))]
    .map((row) => row.map((value) => `"${String(value ?? '').replaceAll('"', '""')}"`).join(','))
    .join('\n')
  await mkdir(directory, { recursive: true })
  await writeFile(join(directory, 'report.json'), `${JSON.stringify(report, null, 2)}\n`)
  await writeFile(join(directory, 'samples.csv'), `${csv}\n`)
}
