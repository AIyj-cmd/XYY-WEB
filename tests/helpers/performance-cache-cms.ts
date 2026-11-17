import { createServer } from 'node:http'
import { once } from 'node:events'
import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import type {
  ChineseNewsFixtureRecord,
  EnglishNewsFixtureMode,
  EnglishNewsFixtureRecord,
} from './english-news-fixture'

export async function startPerformanceCacheCms() {
  const root = resolve(import.meta.dirname, '../..')
  const records = async <T extends { published_at: string }>(name: string): Promise<T[]> => {
    const raw = await readFile(resolve(root, 'tests/fixtures', name), 'utf8')
    return (JSON.parse(raw) as T[]).map((record) => ({
      ...record,
      published_at:
        record.published_at === '__PAST__'
          ? new Date(Date.now() - 60_000).toISOString()
          : record.published_at === '__FUTURE__'
            ? new Date(Date.now() + 86_400_000).toISOString()
            : record.published_at,
    }))
  }
  const initial = {
    chineseRecords: await records<ChineseNewsFixtureRecord>('english-news-records.json'),
    englishRecords: await records<EnglishNewsFixtureRecord>(
      'english-news-independent-records.json'
    ),
  }
  const state = { mode: 'ok' as EnglishNewsFixtureMode, ...structuredClone(initial) }
  const server = createServer((request, response) => {
    response.setHeader('Content-Type', 'application/json')
    const send = (status: number, body: unknown) => {
      response.statusCode = status
      response.end(JSON.stringify(body))
    }
    const url = new URL(request.url ?? '/', 'http://127.0.0.1')
    if (request.method !== 'GET' || !url.pathname.startsWith('/items/'))
      return send(404, { errors: [{ message: 'fixture route not found' }] })
    if (state.mode === 'unavailable') return send(503, { errors: [{ message: state.mode }] })
    if (state.mode === 'unauthorized') return send(401, { errors: [{ message: state.mode }] })
    if (state.mode === 'forbidden') return send(403, { errors: [{ message: state.mode }] })
    if (state.mode === 'invalid') return send(200, { malformed: true })
    if (state.mode === 'empty') return send(200, { data: [] })
    const collection = url.pathname.split('/')[2]
    const source =
      collection === 'news'
        ? state.chineseRecords
        : collection === 'english_news'
          ? state.englishRecords
          : []
    // Chinese lists rely on Directus applying category, whereas English lists filter locally.
    const filter = JSON.parse(url.searchParams.get('filter') ?? '{}') as Record<
      string,
      { _eq?: string; _in?: string[] }
    >
    const data = source.filter((record) =>
      (['slug', 'category', 'status'] as const).every(
        (key) =>
          (filter[key]?._eq === undefined || record[key] === filter[key]._eq) &&
          (filter[key]?._in === undefined || filter[key]._in.includes(record[key]))
      )
    )
    return send(200, { data })
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('missing local CMS fixture port')
  return {
    ...initial,
    url: `http://127.0.0.1:${address.port}`,
    setMode(mode: EnglishNewsFixtureMode) {
      state.mode = mode
    },
    setChineseRecords(value: ChineseNewsFixtureRecord[]) {
      state.chineseRecords = structuredClone(value)
    },
    setEnglishRecords(value: EnglishNewsFixtureRecord[]) {
      state.englishRecords = structuredClone(value)
    },
    async close() {
      server.close()
      await once(server, 'close')
    },
  }
}
