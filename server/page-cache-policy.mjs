import { URL, URLSearchParams } from 'node:url'

const TRACKING = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'utm_id',
])
const PRIVATE_PATH =
  /^\/(?:en\/)?(?:api|cms|admin|auth|graphql|preview|healthz|version|contact)(?:\/|$)/i
const PRIVATE_DIRECTIVE = /(?:^|,)\s*(?:private|no-store|no-cache)(?:\s|,|=|$)/i
const BYPASS_HEADERS = [
  'authorization',
  'cookie',
  'range',
  'if-match',
  'if-none-match',
  'if-modified-since',
  'if-unmodified-since',
  'if-range',
  'upgrade',
  'transfer-encoding',
  'forwarded',
  'cache-control',
  'pragma',
]

function integer(env, name, fallback, maximum) {
  const value = env[name] ?? String(fallback)
  if (!/^[1-9]\d*$/.test(value) || Number(value) > maximum) throw new Error(`Invalid ${name}`)
  return Number(value)
}

export function pageCacheOptions(env = process.env) {
  if (env.PAGE_CACHE_ENABLED !== undefined && !['true', 'false'].includes(env.PAGE_CACHE_ENABLED)) {
    throw new Error('Invalid PAGE_CACHE_ENABLED')
  }
  const maxBytes = integer(env, 'PAGE_CACHE_MAX_MB', 32, 1024) * 1024 * 1024
  const maxEntryBytes = integer(env, 'PAGE_CACHE_MAX_ENTRY_KB', 1024, 16_384) * 1024
  if (maxEntryBytes > maxBytes) throw new Error('PAGE_CACHE_MAX_ENTRY_KB exceeds total budget')
  return {
    enabled: env.PAGE_CACHE_ENABLED !== 'false',
    ttlMs: integer(env, 'PAGE_CACHE_TTL_SECONDS', 60, 3600) * 1000,
    maxBytes,
    maxEntryBytes,
    maxEntries: integer(env, 'PAGE_CACHE_MAX_ENTRIES', 512, 4096),
    maxInflight: integer(env, 'PAGE_CACHE_MAX_INFLIGHT', 16, 128),
    maxWaiters: integer(env, 'PAGE_CACHE_MAX_WAITERS', 64, 512),
    maxWaitersPerKey: 16,
    maxChunksPerEntry: 512,
  }
}

export function pageCacheKey(request, response, expectedOrigin) {
  const canonical = new URL(expectedOrigin)
  const headers = request.headers
  const protocol = response.locals?.requestProtocol ?? request.protocol
  if (request.method !== 'GET' || protocol !== canonical.protocol.slice(0, -1)) return null
  if (String(headers.host || '').toLowerCase() !== canonical.host.toLowerCase()) return null
  if (headers.origin !== undefined && headers.origin !== canonical.origin) return null
  if (BYPASS_HEADERS.some((name) => headers[name] !== undefined)) return null
  const forwardedHost = headers['x-forwarded-host']
  if (forwardedHost !== undefined) {
    const copies = Array.isArray(request.rawHeaders)
      ? request.rawHeaders.filter(
          (name, index) => index % 2 === 0 && name.toLowerCase() === 'x-forwarded-host'
        ).length
      : 0
    if (
      response.locals?.requesterTrustedProxy !== true ||
      typeof forwardedHost !== 'string' ||
      forwardedHost.toLowerCase() !== canonical.host.toLowerCase() ||
      copies !== 1
    )
      return null
  }
  if (headers['x-forwarded-proto'] !== undefined && headers['x-forwarded-proto'] !== protocol)
    return null
  if (headers['content-length'] !== undefined && headers['content-length'] !== '0') return null
  const original = request.originalUrl || request.url
  if (!original || original.length > 4096 || !original.startsWith('/') || original.includes('\\'))
    return null
  let url
  try {
    url = new URL(original, canonical)
    const path = decodeURIComponent(url.pathname)
    if (
      url.origin !== canonical.origin ||
      /\/{2,}|\\/.test(path) ||
      /%(?:2f|5c|25)/i.test(url.pathname)
    )
      return null
    if (PRIVATE_PATH.test(path)) return null
  } catch {
    return null
  }
  const allowed =
    url.pathname === '/news'
      ? ['cat', 'all']
      : url.pathname === '/en/news'
        ? ['category', 'all']
        : []
  const parameters = new URLSearchParams()
  for (const [name, value] of url.searchParams) {
    if (TRACKING.has(name)) continue
    if (!allowed.includes(name) || parameters.has(name) || value.length > 128) return null
    parameters.set(name, value)
  }
  parameters.sort()
  return `${canonical.origin}${url.pathname}?${parameters}`
}

export function publicCacheResponse(response) {
  const cacheControl = String(response.getHeader('cache-control') || '')
  const vary = String(response.getHeader('vary') || '')
    .split(',')
    .map((name) => name.trim().toLowerCase())
    .filter(Boolean)
  return (
    response.statusCode === 200 &&
    /^text\/html(?:;|$)/i.test(String(response.getHeader('content-type') || '')) &&
    /(?:^|,)\s*public(?:\s|,|$)/i.test(cacheControl) &&
    !PRIVATE_DIRECTIVE.test(cacheControl) &&
    !response.hasHeader('set-cookie') &&
    !response.hasHeader('www-authenticate') &&
    vary.every((name) => name === 'accept-encoding')
  )
}

export function replayHeaders(response) {
  const names = [
    'content-type',
    'content-language',
    'cache-control',
    'vary',
    'etag',
    'last-modified',
    'link',
    'x-robots-tag',
    'content-disposition',
  ]
  return Object.fromEntries(
    names.flatMap((name) => {
      const value = response.getHeader(name)
      return value === undefined ? [] : [[name, value]]
    })
  )
}
