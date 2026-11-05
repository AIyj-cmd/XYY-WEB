import { describe, expect, it } from 'vitest'
import { createPageCacheStore } from '../../server/page-cache-store.mjs'

const limits = {
  maxBytes: 10,
  maxEntryBytes: 8,
  maxEntries: 2,
  maxInflight: 2,
  maxWaiters: 2,
  maxWaitersPerKey: 1,
  ttlMs: 1000,
  maxChunksPerEntry: 512,
}

describe('bounded page cache storage', () => {
  it('accounts stored and in-flight payload together and evicts least recently used entries', () => {
    const store = createPageCacheStore(limits, () => 100)
    const a = store.begin('a')!
    store.append(a, 'aaaa')
    store.finish(a, {}, 100)
    const b = store.begin('b')!
    store.append(b, 'bbbb')
    store.finish(b, {}, 100)
    expect(store.get('a')).not.toBeNull()
    const c = store.begin('c')!
    store.append(c, 'cccc')
    expect(store.get('b')).toBeNull()
    expect(store.stats()).toMatchObject({ storedBytes: 4, inflightBytes: 4, payloadBytes: 8 })
    store.finish(c, {}, 100)
    expect(store.stats()).toMatchObject({ entries: 2, inflight: 0, payloadBytes: 8 })
  })

  it('abandons oversized/in-flight-over-budget capture and releases payload exactly once', () => {
    const store = createPageCacheStore(limits)
    const a = store.begin('a')!
    const b = store.begin('b')!
    store.append(a, 'aaaaaa')
    store.append(b, 'bbbbbb')
    expect(store.active(b)).toBe(false)
    expect(store.stats()).toMatchObject({ inflight: 1, inflightBytes: 6, payloadBytes: 6 })
    store.append(a, 'xxx')
    expect(store.active(a)).toBe(false)
    store.abort(a)
    store.abort(b)
    expect(store.stats()).toMatchObject({ inflight: 0, payloadBytes: 0 })
  })

  it('bounds flight count, waiter count and per-key waiters while cancellation frees slots', () => {
    const store = createPageCacheStore(limits)
    const a = store.begin('a')!
    const b = store.begin('b')!
    expect(store.begin('c')).toBeNull()
    const detach = store.wait(a, () => {})!
    expect(store.wait(a, () => {})).toBeNull()
    let notified = 0
    store.wait(b, (entry: unknown) => {
      expect(entry).toBeNull()
      notified++
    })
    expect(store.stats().waiters).toBe(2)
    detach()
    detach()
    expect(store.stats().waiters).toBe(1)
    store.abort(b)
    expect(notified).toBe(1)
    expect(store.stats().waiters).toBe(0)
  })

  it('expires entries without stale replay and does not store a response that outlived its TTL', () => {
    let clock = 0
    const store = createPageCacheStore(limits, () => clock)
    const a = store.begin('a')!
    store.append(a, 'aaa')
    store.finish(a, {}, clock)
    clock = 1000
    expect(store.get('a')).toBeNull()
    const b = store.begin('b')!
    store.append(b, 'bbb')
    clock = 2001
    store.finish(b, {}, 1000)
    expect(store.get('b')).toBeNull()
    expect(store.stats().payloadBytes).toBe(0)
  })
})
