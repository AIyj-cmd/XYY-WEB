import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { validateOrigin } from './lib/perf-http.mjs'
import { runBaseline, writeReport } from './lib/perf-report.mjs'

export function parseOptions(argv) {
  const options = { paths: [], repeats: 3, concurrency: 1, timeoutMs: 15_000, encoding: 'identity' }
  const values = new Map([
    ['--origin', 'origin'],
    ['--output', 'output'],
    ['--sitemap', 'sitemap'],
    ['--sitemap-origin', 'sitemapOrigin'],
    ['--environment', 'environment'],
    ['--repeats', 'repeats'],
    ['--concurrency', 'concurrency'],
    ['--timeout-ms', 'timeoutMs'],
    ['--encoding', 'encoding'],
    ['--source-commit', 'sourceCommit'],
  ])
  for (let index = 0; index < argv.length; index++) {
    const flag = argv[index]
    if (flag === '--allow-public') {
      options.allowPublic = true
      continue
    }
    const value = argv[++index]
    if (!value || value.startsWith('--')) throw new Error(`Missing value for ${flag}`)
    if (flag === '--path') options.paths.push(value)
    else if (values.has(flag)) options[values.get(flag)] = value
    else throw new Error(`Unknown option: ${flag}`)
  }
  if (!options.origin || !options.output) {
    throw new Error(
      'Usage: node scripts/perf-baseline.mjs --origin http://127.0.0.1:4321 --output directory [--path /] [--sitemap-origin https://56xyy.com]'
    )
  }
  options.origin = validateOrigin(options.origin, options.allowPublic)
  if (options.sitemapOrigin) options.sitemapOrigin = validateOrigin(options.sitemapOrigin, true)
  for (const [key, maximum] of [
    ['repeats', 100],
    ['concurrency', 4],
    ['timeoutMs', 120_000],
  ]) {
    options[key] = Number(options[key])
    if (!Number.isInteger(options[key]) || options[key] < 1 || options[key] > maximum) {
      throw new Error(`Invalid ${key}: expected integer 1..${maximum}`)
    }
  }
  if (!['identity', 'gzip', 'br'].includes(options.encoding)) throw new Error('Invalid encoding')
  return options
}

async function main() {
  const options = parseOptions(process.argv.slice(2))
  if (!options.sourceCommit) {
    try {
      options.sourceCommit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
    } catch {
      options.sourceCommit = 'unknown'
    }
  }
  const report = await runBaseline(options)
  await writeReport(report, resolve(options.output))
  console.log(
    JSON.stringify({
      output: resolve(options.output),
      summary: report.summary,
      errors: report.errors,
    })
  )
  if (report.errors.length || report.summary.all.failed) process.exitCode = 1
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error.message)
    process.exitCode = 1
  })
}
