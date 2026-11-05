import { pageCacheKey, pageCacheOptions } from './page-cache-policy.mjs'
import { createPageCacheStore } from './page-cache-store.mjs'
import { capturePage } from './page-cache-capture.mjs'

function sendEntry(response, entry, now) {
  if (response.destroyed || response.writableEnded) return
  response.statusCode = 200
  for (const [name, value] of Object.entries(entry.headers)) response.setHeader(name, value)
  response.setHeader('Age', String(Math.max(0, Math.floor((now() - entry.createdAt) / 1000))))
  response.setHeader('X-Page-Cache', 'HIT')
  response.setHeader('Content-Length', String(entry.bytes))
  for (const chunk of entry.chunks) response.write(chunk)
  response.end()
}

export function createPageCache({ origin, env = process.env, now = Date.now }) {
  const options = pageCacheOptions(env)
  const store = createPageCacheStore(options, now)
  function middleware(request, response, next) {
    if (response.headersSent) return next()
    const bypass = () => {
      if (response.destroyed || response.writableEnded) return
      response.setHeader('X-Page-Cache', 'BYPASS')
      next()
    }
    const key = options.enabled ? pageCacheKey(request, response, origin) : null
    if (!key) return bypass()
    const entry = store.get(key)
    if (entry) return sendEntry(response, entry, now)
    const pending = store.pending(key)
    if (pending) {
      let timer
      const cleanup = () => {
        globalThis.clearTimeout(timer)
        response.off('close', closed)
      }
      const detach = store.wait(pending, (cached) => {
        cleanup()
        if (cached) sendEntry(response, cached, now)
        else bypass()
      })
      function closed() {
        detach?.()
        cleanup()
      }
      if (!detach) return bypass()
      response.once('close', closed)
      timer = setTimeout(() => {
        detach()
        cleanup()
        bypass()
      }, 10_000)
      timer.unref()
      return
    }
    const flight = store.begin(key)
    if (!flight) return bypass()
    response.setHeader('X-Page-Cache', 'MISS')
    capturePage(response, store, flight, now)
    next()
  }
  middleware.stats = store.stats
  return middleware
}
