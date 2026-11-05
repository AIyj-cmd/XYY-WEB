import { Buffer } from 'node:buffer'

/** Payload accounting covers stored chunks plus every captured in-flight chunk. */
export function createPageCacheStore(options, now = Date.now) {
  const entries = new Map()
  const flights = new Map()
  let storedBytes = 0
  let inflightBytes = 0
  let waiterCount = 0
  const active = (flight) => flights.get(flight.key) === flight
  function remove(key) {
    const entry = entries.get(key)
    if (entry) storedBytes -= entry.bytes
    entries.delete(key)
  }
  function makeRoom(bytes) {
    while (storedBytes + inflightBytes + bytes > options.maxBytes && entries.size) {
      remove(entries.keys().next().value)
    }
    return storedBytes + inflightBytes + bytes <= options.maxBytes
  }
  function release(flight, entry = null) {
    if (!active(flight)) return
    flights.delete(flight.key)
    inflightBytes -= flight.bytes
    flight.chunks = []
    flight.bytes = 0
    const waiters = [...flight.waiters]
    flight.waiters.clear()
    waiterCount -= waiters.length
    for (const waiter of waiters) waiter(entry)
  }
  return {
    get(key) {
      const entry = entries.get(key)
      if (!entry) return null
      if (now() - entry.createdAt >= options.ttlMs) {
        remove(key)
        return null
      }
      entries.delete(key)
      entries.set(key, entry)
      return entry
    },
    pending: (key) => flights.get(key),
    begin(key) {
      if (flights.has(key) || flights.size >= options.maxInflight) return null
      const flight = { key, chunks: [], bytes: 0, waiters: new Set() }
      flights.set(key, flight)
      return flight
    },
    wait(flight, callback) {
      if (
        !active(flight) ||
        waiterCount >= options.maxWaiters ||
        flight.waiters.size >= options.maxWaitersPerKey
      )
        return null
      flight.waiters.add(callback)
      waiterCount++
      return () => {
        if (flight.waiters.delete(callback)) waiterCount--
      }
    },
    append(flight, chunk, encoding) {
      if (!active(flight) || chunk === undefined || chunk === null) return
      if (
        typeof chunk !== 'string' &&
        !Buffer.isBuffer(chunk) &&
        !(chunk instanceof globalThis.Uint8Array)
      ) {
        release(flight)
        return
      }
      const size = typeof chunk === 'string' ? Buffer.byteLength(chunk, encoding) : chunk.byteLength
      if (size === 0) return
      if (
        flight.chunks.length >= options.maxChunksPerEntry ||
        flight.bytes + size > options.maxEntryBytes ||
        !makeRoom(size)
      ) {
        release(flight)
        return
      }
      inflightBytes += size
      flight.bytes += size
      try {
        flight.chunks.push(Buffer.from(chunk, typeof encoding === 'string' ? encoding : undefined))
      } catch (error) {
        release(flight)
        throw error
      }
    },
    finish(flight, headers, createdAt) {
      if (!active(flight)) return
      if (now() - createdAt >= options.ttlMs) {
        release(flight)
        return
      }
      const entry = { chunks: flight.chunks, bytes: flight.bytes, headers, createdAt }
      remove(flight.key)
      while (entries.size >= options.maxEntries) remove(entries.keys().next().value)
      entries.set(flight.key, entry)
      storedBytes += entry.bytes
      release(flight, entry)
    },
    abort: (flight) => release(flight),
    active,
    stats: () => ({
      entries: entries.size,
      inflight: flights.size,
      waiters: waiterCount,
      storedBytes,
      inflightBytes,
      payloadBytes: storedBytes + inflightBytes,
    }),
  }
}
