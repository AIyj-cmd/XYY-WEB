import { preservesPublicResourceCache } from './static-asset-cache.mjs'

const PUBLIC_HTML_CACHE_CONTROL = 'public, max-age=60, s-maxage=300'
const NO_STORE = 'no-store'
const PRIVATE_PATHS = [
  '/api',
  '/admin',
  '/auth',
  '/cms',
  '/contact',
  '/en/contact',
  '/graphql',
  '/preview',
]
const PRIVATE_QUERY_KEYS = new Set(['preview', 'draft', 'token'])

function requestUrl(request) {
  const value = request.originalUrl || request.url || '/'
  return new globalThis.URL(value, 'http://localhost')
}

function requestPath(request) {
  return requestUrl(request).pathname
}

function hasRequestCredentials(request) {
  return Boolean(request.headers.authorization?.trim() || request.headers.cookie?.trim())
}

function responseHeader(response, headers, name) {
  const normalizedName = name.toLowerCase()
  if (Array.isArray(headers)) {
    for (let index = 0; index < headers.length; index += 2) {
      if (String(headers[index]).toLowerCase() === normalizedName) return headers[index + 1]
    }
  } else if (headers) {
    const entry = Object.entries(headers).find(([key]) => key.toLowerCase() === normalizedName)
    if (entry) return entry[1]
  }
  return response.getHeader(name)
}

function hasResponseHeader(response, headers, name) {
  return responseHeader(response, headers, name) !== undefined
}

function isPrivatePath(request) {
  return (
    PRIVATE_PATHS.some(
      (path) => requestPath(request) === path || requestPath(request).startsWith(`${path}/`)
    ) || [...requestUrl(request).searchParams.keys()].some((key) => PRIVATE_QUERY_KEYS.has(key))
  )
}

function responseContentType(response, headers) {
  const configured = responseHeader(response, headers, 'content-type')
  return typeof configured === 'string' ? configured : ''
}

function isSuccessfulSafeRequest(request, statusCode) {
  const method = request.method?.toUpperCase()
  return (method === 'GET' || method === 'HEAD') && statusCode >= 200 && statusCode < 300
}

function headerCacheControl(headers) {
  if (!headers) return ''
  if (Array.isArray(headers)) {
    for (let index = 0; index < headers.length; index += 2) {
      if (String(headers[index]).toLowerCase() === 'cache-control')
        return String(headers[index + 1])
    }
    return ''
  }
  const entry = Object.entries(headers).find(([key]) => key.toLowerCase() === 'cache-control')
  const value = entry?.[1]
  return typeof value === 'string' ? value : ''
}

function hasPrivateCacheDirective(value) {
  return /(?:^|,)\s*(?:private|no-cache|no-store)(?:\s|,|=|$)/i.test(value)
}

export function shouldCachePublicHtml({
  request,
  response,
  statusCode,
  headers,
  cacheControl = '',
}) {
  if (!isSuccessfulSafeRequest(request, statusCode)) return false
  if (hasRequestCredentials(request) || hasResponseHeader(response, headers, 'set-cookie'))
    return false
  if (isPrivatePath(request)) return false
  if (hasPrivateCacheDirective(cacheControl)) return false
  return /^text\/html(?:;|$)/i.test(responseContentType(response, headers))
}

function replaceCacheControl(headers, value) {
  if (!headers) return headers
  if (Array.isArray(headers)) {
    const result = []
    for (let index = 0; index < headers.length; index += 2) {
      if (String(headers[index]).toLowerCase() !== 'cache-control') {
        result.push(headers[index], headers[index + 1])
      }
    }
    return [...result, 'Cache-Control', value]
  }
  const result = { ...headers }
  for (const key of Object.keys(result)) {
    if (key.toLowerCase() === 'cache-control') delete result[key]
  }
  return { ...result, 'Cache-Control': value }
}

/**
 * Starts every response at no-store, then relaxes only anonymous public HTML
 * before headers are committed. Existing static-asset cache headers are kept.
 */
export function createPublicHtmlCachePolicy() {
  return (request, response, next) => {
    const setHeader = response.setHeader.bind(response)
    let downstreamCacheControl = ''
    let applyingPolicy = false
    response.setHeader = (name, value) => {
      if (!applyingPolicy && String(name).toLowerCase() === 'cache-control') {
        downstreamCacheControl = typeof value === 'string' ? value : ''
      }
      return setHeader(name, value)
    }
    const setPolicyCacheControl = (value) => {
      applyingPolicy = true
      response.setHeader('Cache-Control', value)
      applyingPolicy = false
    }
    setPolicyCacheControl(NO_STORE)

    const applyPolicy = (statusCode = response.statusCode, headers) => {
      if (response.headersSent) return { headers, cacheControl: NO_STORE }
      const contentType = responseContentType(response, headers)
      const cacheControl = headerCacheControl(headers) || downstreamCacheControl
      if (
        preservesPublicResourceCache({
          method: request.method?.toUpperCase(),
          path: requestPath(request),
          response,
          statusCode,
          cacheControl,
          contentType,
          hasSetCookie: hasResponseHeader(response, headers, 'set-cookie'),
        })
      )
        return { headers, cacheControl }

      const resolvedCacheControl = shouldCachePublicHtml({
        request,
        response,
        statusCode,
        headers,
        cacheControl,
      })
        ? PUBLIC_HTML_CACHE_CONTROL
        : NO_STORE
      setPolicyCacheControl(resolvedCacheControl)
      return {
        headers: replaceCacheControl(headers, resolvedCacheControl),
        cacheControl: resolvedCacheControl,
      }
    }
    const writeHead = response.writeHead.bind(response)
    const end = response.end.bind(response)

    response.writeHead = (statusCode, statusMessage, headers) => {
      const suppliedHeaders = typeof statusMessage === 'object' ? statusMessage : headers
      const policy = applyPolicy(statusCode, suppliedHeaders)
      if (typeof statusMessage === 'object') return writeHead(statusCode, policy.headers)
      return writeHead(statusCode, statusMessage, policy.headers)
    }
    response.end = (...args) => {
      applyPolicy()
      return end(...args)
    }
    next()
  }
}

export { NO_STORE, PUBLIC_HTML_CACHE_CONTROL }
