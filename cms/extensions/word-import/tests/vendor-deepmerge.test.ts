import { createRequire } from 'node:module'
import { describe, expect, it } from 'vitest'

const require = createRequire(import.meta.url)
const patchedMerge = require('../vendor/deepmerge/index.js') as {
  (target: object, source: object, options?: Record<string, unknown>): object
  all(values: object[], options?: Record<string, unknown>): object
}

function poisonedPayload() {
  return JSON.parse('{"__proto__":{"xyyInheritedPrivilege":true}}') as object
}

// Exact affected 4.3.1 guard/write sequence from index.js lines 39–60, kept
// here solely as a regression oracle for the disclosed null-prototype bypass.
function published431Merge(target: object, source: object) {
  const destination: Record<string, unknown> = {}
  const propertyIsOnObject = (object: object, key: string) => key in object
  const propertyIsUnsafe = (key: string) => propertyIsOnObject(target, key)
    && !(Object.hasOwn(target, key) && Object.propertyIsEnumerable.call(target, key))
  for (const key of Object.keys(source)) {
    if (propertyIsUnsafe(key)) continue
    destination[key] = (source as Record<string, unknown>)[key]
  }
  return destination
}

describe('local deepmerge security backport', () => {
  it('blocks the published 4.3.1 null-prototype target bypass', () => {
    const vulnerable = published431Merge(Object.create(null), poisonedPayload())
    expect((vulnerable as { xyyInheritedPrivilege?: boolean }).xyyInheritedPrivilege).toBe(true)

    const patched = patchedMerge(Object.create(null), poisonedPayload())
    expect((patched as { xyyInheritedPrivilege?: boolean }).xyyInheritedPrivilege).toBeUndefined()
    expect(Object.getPrototypeOf(patched)).toBe(Object.prototype)
  })

  it('retains ordinary nested merge behavior required by node-resolve defaults', () => {
    expect(patchedMerge({ extensions: ['.js'], nested: { before: true } }, { nested: { after: true } })).toEqual({
      extensions: ['.js'],
      nested: { before: true, after: true },
    })
  })

  it('preserves array, clone, custom-merge, symbol, and safe own-key behavior', () => {
    const symbol = Symbol('xyy')
    const source = { nested: { after: true }, values: [2], copy: { reuse: true }, [symbol]: 'symbol-value' }
    const cloneDisabled = patchedMerge({ nested: { before: true }, values: [1] }, source, {
      clone: false,
      customMerge: (key: string) => key === 'values' ? (left: number[], right: number[]) => [...left, ...right] : undefined,
    }) as { nested: object; values: number[]; copy: object; [symbol]: string }
    expect(cloneDisabled).toEqual({ nested: { before: true, after: true }, values: [1, 2], copy: { reuse: true }, [symbol]: 'symbol-value' })
    expect(cloneDisabled.copy).toBe(source.copy)

    const target = Object.create(null) as Record<string, unknown>
    Object.defineProperty(target, '__proto__', { configurable: true, enumerable: true, value: { inherited: true } })
    const protectedResult = patchedMerge(target, { ok: true }) as { ok?: boolean; inherited?: boolean }
    expect(protectedResult).toEqual({ ok: true })
    expect(protectedResult.inherited).toBeUndefined()
  })

  it('keeps recursive null-prototype data safe and supports deepmerge.all', () => {
    const first = Object.create(null) as Record<string, unknown>
    first.nested = Object.assign(Object.create(null), { before: true })
    const merged = patchedMerge(first, { nested: { after: true } }) as { nested: { before?: boolean; after?: boolean } }
    expect(merged).toEqual({ nested: { before: true, after: true } })
    expect(Object.getPrototypeOf(merged.nested)).toBe(Object.prototype)
    expect(patchedMerge.all([{ one: true }, { two: true }])).toEqual({ one: true, two: true })
  })
})
