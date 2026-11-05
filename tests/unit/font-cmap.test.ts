import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'vitest'
import { sourceFontCodePoints } from '../../scripts/lib/font-cmap.mjs'

describe('source font glyph availability', () => {
  it.each(['AlibabaPuHuiTi-3-55-Regular.ttf', 'AlibabaPuHuiTi-3-105-Heavy.ttf'])(
    'reads the actual Unicode cmap for %s instead of trusting generated CSS ranges',
    async (name) => {
      const points = sourceFontCodePoints(
        await readFile(`node_modules/@fontpkg/alibaba-puhuiti-3-0/${name}`)
      )
      expect(points.has('A'.codePointAt(0)!)).toBe(true)
      expect(points.has('新'.codePointAt(0)!)).toBe(true)
      expect(points.has('\n'.codePointAt(0)!)).toBe(false)
      expect(points.has('🌲'.codePointAt(0)!)).toBe(false)
      // The bundled Heavy source has a smaller cmap than Regular; do not
      // assume both weights cover the same CJK repertoire.
      expect(points.has('語'.codePointAt(0)!)).toBe(name.includes('Regular'))
    }
  )
  it('rejects a source without a cmap instead of pretending all requested glyphs exist', () => {
    expect(() => sourceFontCodePoints(Buffer.alloc(12))).toThrow('no cmap')
  })
})
