import { publicCacheResponse, replayHeaders } from './page-cache-policy.mjs'

function suppliedHeader(args, name, response) {
  const headers = typeof args[1] === 'object' ? args[1] : args[2]
  if (Array.isArray(headers)) {
    for (let index = 0; index < headers.length; index += 2) {
      if (String(headers[index]).toLowerCase() === name) return headers[index + 1]
    }
  } else if (headers) {
    const entry = Object.entries(headers).find(([key]) => key.toLowerCase() === name)
    if (entry) return entry[1]
  }
  return response.getHeader(name)
}

/** Installed after compression: capture source chunks, then call its existing wrappers. */
export function capturePage(response, store, flight, now) {
  let cacheable = false
  let createdAt = now()
  let expectedBytes
  const write = response.write.bind(response)
  const end = response.end.bind(response)
  const writeHead = response.writeHead.bind(response)
  response.writeHead = (...args) => {
    const sourceEncoding = suppliedHeader(args, 'content-encoding', response)
    const declaredLength = suppliedHeader(args, 'content-length', response)
    expectedBytes = declaredLength === undefined ? undefined : Number(declaredLength)
    const result = writeHead(...args)
    // Existing cache policy and compression have now committed the effective headers.
    cacheable = (!sourceEncoding || sourceEncoding === 'identity') && publicCacheResponse(response)
    createdAt = now()
    if (!cacheable) store.abort(flight)
    return result
  }
  const append = (chunk, encoding) => {
    store.append(flight, chunk, typeof encoding === 'string' ? encoding : undefined)
    if (!store.active(flight) && !response.headersSent) response.setHeader('X-Page-Cache', 'BYPASS')
  }
  response.write = (chunk, encoding, callback) => {
    append(chunk, encoding)
    return write(chunk, encoding, callback)
  }
  response.end = (chunk, encoding, callback) => {
    if (typeof chunk !== 'function') append(chunk, encoding)
    return end(chunk, encoding, callback)
  }
  response.once('finish', () => {
    if (
      cacheable &&
      response.writableFinished &&
      store.active(flight) &&
      (expectedBytes === undefined || expectedBytes === flight.bytes) &&
      publicCacheResponse(response)
    ) {
      store.finish(flight, replayHeaders(response), createdAt)
    } else store.abort(flight)
  })
  response.once('close', () => store.abort(flight))
  response.once('error', () => store.abort(flight))
}
