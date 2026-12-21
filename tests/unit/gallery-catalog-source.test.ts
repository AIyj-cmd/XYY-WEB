import { readdir } from 'node:fs/promises'

import { describe, expect, it } from 'vitest'

import { parseGalleryCatalog, readGalleryCatalog } from '../../scripts/lib/gallery-catalog.mjs'

const catalogPath = 'src/data/about/gallery-catalog.ts'
type CatalogEntry = { id: string; filename: string; width: number; height: number; scene: string }

describe('gallery catalog source contract', () => {
  it('keeps the 157 original ids, dimensions, and source filenames stable', async () => {
    const catalog = await readGalleryCatalog(catalogPath)
    const sourceFiles = (await readdir('public/about/gallery'))
      .filter((file) => /^gallery-\d+\.webp$/.test(file))
      .sort()
    expect(catalog).toHaveLength(157)
    const typedCatalog = catalog as CatalogEntry[]
    expect(new Set(typedCatalog.map((entry) => entry.id)).size).toBe(157)
    expect(typedCatalog.map((entry) => entry.filename).sort()).toEqual(sourceFiles)
    for (const entry of typedCatalog) {
      expect(entry.width).toBeGreaterThan(0)
      expect(entry.height).toBeGreaterThan(0)
      expect(entry.scene).toMatch(/^[a-z-]+$/)
    }
  })

  it('expands each literal ID once in catalog order and preserves legacy declaration order', () => {
    for (const ids of [
      [99, 2],
      [1001, 12, 3],
      [15, 9, 4, 1],
    ]) {
      for (const order of [ids, [...ids].reverse()]) {
        const grouped = `...galleryGroup([${order.join(',')}], 1280, 960, 'training')`
        const single = "gallery(10, 960, 1280, 'archive')"
        const singles = order.map((id) => `gallery(${id}, 1280, 960, 'training')`)
        const legacy = parseGalleryCatalog(`const galleryCatalog = [${[single, ...singles]}]`) as {
          id: number
        }[]
        expect(legacy.map((entry) => entry.id)).toEqual([10, ...order])
        const expected = [...legacy].sort((a, b) => a.id - b.id)
        for (const entries of [
          [grouped, single],
          [single, grouped],
        ]) {
          expect(
            parseGalleryCatalog(`const galleryCatalog = inCatalogOrder([${entries}])`)
          ).toEqual(expected)
        }
      }
    }
  })

  it('rejects duplicate IDs and nonliteral group inputs in each entry position', () => {
    const other = "gallery(7, 1280, 960, 'training')"
    for (const [ids, reason] of [
      ['[7, 1]', 'duplicate_id_7'],
      ['[8, 8]', 'duplicate_id_8'],
      ['[]', 'ids_must_be_nonempty_literal_array'],
      ['ids', 'ids_must_be_nonempty_literal_array'],
      ['[id]', 'id_must_be_numeric_literal'],
      ['[...ids]', 'id_must_be_numeric_literal'],
      ['[0]', 'id_must_be_positive_integer'],
    ]) {
      const group = `...galleryGroup(${ids}, 1280, 960, 'training')`
      for (const entries of [
        [group, other],
        [other, group],
      ]) {
        expect(() =>
          parseGalleryCatalog(`const galleryCatalog = inCatalogOrder([${entries}])`)
        ).toThrow(reason)
      }
    }
  })

  it('rejects empty, spread, duplicate, computed, and malformed catalog entries', () => {
    expect(() => parseGalleryCatalog('const galleryCatalog = []')).toThrow(
      'galleryCatalog_must_not_be_empty'
    )
    expect(() => parseGalleryCatalog('const galleryCatalog = [...items]')).toThrow(
      'entry_1_must_be_gallery_literal_call'
    )
    expect(() => parseGalleryCatalog('const galleryCatalog = [')).toThrow('typescript_parse_error')
    expect(() =>
      parseGalleryCatalog(
        `const galleryCatalog = [gallery(1, 10, 10, 'archive'), gallery(1, 10, 10, 'archive')]`
      )
    ).toThrow('duplicate_id_1')
    expect(() =>
      parseGalleryCatalog(`const galleryCatalog = [gallery(id, 10, 10, 'archive')]`)
    ).toThrow('id_must_be_numeric_literal')
    expect(() => parseGalleryCatalog(`const galleryCatalog = [gallery(1, 10, 10, scene)]`)).toThrow(
      'scene_must_be_string_literal'
    )
  })
})
