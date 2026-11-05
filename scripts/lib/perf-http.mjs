import http from 'node:http'
import https from 'node:https'
import { Buffer } from 'node:buffer'
import { performance } from 'node:perf_hooks'
import { URL } from 'node:url'
import { brotliDecompressSync, gunzipSync, inflateSync } from 'node:zlib'

const loopback = new Set(['localhost', '127.0.0.1', '[::1]'])
const forbiddenHosts = new Set(['wz.tomatopia.top', '47.82.105.103'])
const privatePaths = /^\/(?:api|admin|auth|cms|graphql|preview)(?:\/|$)/i
const canonicalHostname = (hostname) => hostname.toLowerCase().replace(/\.+$/, '')

export function validateOrigin(value, allowPublic = false) {
  const url = new URL(value)
  if (
    !['http:', 'https:'].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash ||
    forbiddenHosts.has(canonicalHostname(url.hostname)) ||
    (!allowPublic && !loopback.has(url.hostname))
  )
    throw new Error('Expected a loopback HTTP(S) origin; public probes require --allow-public')
  return url.origin
}

export function targetUrl(value, origin, sourceOrigin = origin) {
  const url = new URL(value, origin)
  if (
    ![origin, sourceOrigin].includes(url.origin) ||
    url.username ||
    url.password ||
    forbiddenHosts.has(canonicalHostname(url.hostname))
  )
    throw new Error(`Cross-origin URL refused: ${url.origin}`)
  const path = decodeURIComponent(url.pathname)
  if (/\/{2,}|\\/.test(path) || /%(?:2f|5c|25)/i.test(url.pathname)) {
    throw new Error('Ambiguous pathname refused')
  }
  if (
    privatePaths.test(path) ||
    /\/(?:script|recorder)\.js$/i.test(path) ||
    [...url.searchParams.keys()].some((key) => ['token', 'preview', 'draft'].includes(key))
  )
    throw new Error('Private or tracking URL refused')
  const target = new URL(origin)
  target.pathname = url.pathname
  target.search = url.search
  if (target.origin !== origin) throw new Error('Remapped URL escaped the target origin')
  return target.href
}

function decode(body, encoding, maxBytes) {
  const options = { maxOutputLength: maxBytes }
  if (encoding === 'br') return brotliDecompressSync(body, options)
  if (encoding === 'gzip') return gunzipSync(body, options)
  if (encoding === 'deflate') return inflateSync(body, options)
  if (encoding && encoding !== 'identity') throw new Error(`Unsupported encoding: ${encoding}`)
  return body
}

/** GET only, no redirect following, cookies, browser execution or automatic retries. */
export function measureUrl(
  url,
  { timeoutMs = 15_000, encoding = 'identity', maxBytes = 16_777_216 } = {}
) {
  return new Promise((resolve) => {
    const started = performance.now()
    const result = {
      url,
      status: null,
      ttfbMs: null,
      totalMs: null,
      encodedBytes: 0,
      decodedBytes: null,
      htmlBytes: null,
      contentType: '',
      contentEncoding: '',
      pageCache: '',
      error: null,
    }
    let settled = false
    let timer
    const finish = (error, body = '') => {
      if (settled) return
      settled = true
      globalThis.clearTimeout(timer)
      result.totalMs = performance.now() - started
      result.error = error ? String(error.message || error) : null
      resolve({ ...result, body })
    }
    const transport = new URL(url).protocol === 'https:' ? https : http
    const request = transport.get(
      url,
      {
        agent: false,
        headers: { 'Accept-Encoding': encoding, 'User-Agent': 'XYY-Performance-Probe/1.0' },
      },
      (response) => {
        result.ttfbMs = performance.now() - started
        result.status = response.statusCode
        result.contentType = response.headers['content-type'] || ''
        result.contentEncoding = response.headers['content-encoding'] || ''
        result.pageCache = response.headers['x-page-cache'] || ''
        const chunks = []
        response.on('data', (chunk) => {
          result.encodedBytes += chunk.length
          if (result.encodedBytes > maxBytes) {
            const error = new Error('Response exceeds byte limit')
            finish(error)
            request.destroy(error)
          } else chunks.push(chunk)
        })
        response.once('error', finish)
        response.once('aborted', () => finish(new Error('Response aborted')))
        response.once('end', () => {
          if (settled) return
          try {
            const body = decode(Buffer.concat(chunks), result.contentEncoding, maxBytes)
            result.decodedBytes = body.length
            result.htmlBytes = /^text\/html(?:;|$)/i.test(result.contentType) ? body.length : null
            const error =
              result.status < 200 || result.status >= 300
                ? new Error(`HTTP ${result.status}; redirects are not followed`)
                : null
            finish(error, body.toString('utf8'))
          } catch (error) {
            finish(error)
          }
        })
      }
    )
    request.once('error', finish)
    timer = setTimeout(
      () => request.destroy(new Error(`Request timeout after ${timeoutMs}ms`)),
      timeoutMs
    )
  })
}
