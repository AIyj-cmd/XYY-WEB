import { describe, expect, it } from 'vitest'
import { readFile, readdir } from 'node:fs/promises'
import { join, extname } from 'node:path'
import { buildFontCorpus } from '../../scripts/lib/font-corpus.mjs'
import {
  parseUnicodeRange,
  selectCorpusFaces,
  unicodeRange,
} from '../../scripts/lib/font-ranges.mjs'

const face = (file: string, range: string) =>
  `@font-face{font-family:"Alibaba PuHuiTi";src:url("./${file}.woff2");font-weight:400;font-display:optional;unicode-range:${range};}`

describe('semantic font shards', () => {
  it('round trips disjoint Unicode ranges including supplementary code points', () => {
    expect([...parseUnicodeRange(unicodeRange([67, 65, 66, 0x1f600, 65]))]).toEqual([
      65, 66, 67, 0x1f600,
    ])
    expect(() => parseUnicodeRange('U+FFFF-0000')).toThrow('Invalid')
  })
  it('keeps every matching face rather than selecting the smallest file', () => {
    const result = selectCorpusFaces(
      face('first', 'U+41-43') + face('second', 'U+4E00-4E02') + face('unused', 'U+FF00'),
      [65, 67, 0x4e00]
    )
    expect(result.faces.map((entry) => entry.file)).toEqual(['first.woff2', 'second.woff2'])
    expect(result.faces[0].css).toContain('unicode-range:U+41,U+43;')
    expect(result.unsupportedCodePoints).toEqual([])
  })
  it('rejects overlapping faces and explicitly reports missing corpus glyphs', () => {
    expect(() =>
      selectCorpusFaces(face('first', 'U+41-43') + face('second', 'U+42'), [65, 66])
    ).toThrow('Overlapping')
    expect(selectCorpusFaces(face('first', 'U+41'), [65, 66]).unsupportedCodePoints).toEqual([66])
    expect(() => selectCorpusFaces('@font-face{src:local(foo)}', [65])).toThrow('missing')
  })
  it('preserves the complete pre-existing source corpus exactly once across semantic groups', async () => {
    const root = process.cwd()
    const extensions = new Set(['.astro', '.css', '.js', '.json', '.md', '.mjs', '.ts', '.tsx'])
    async function texts(directory: string): Promise<string[]> {
      const result: string[] = []
      for (const entry of await readdir(directory, { withFileTypes: true })) {
        const path = join(directory, entry.name)
        if (entry.isDirectory()) result.push(...(await texts(path)))
        else if (extensions.has(extname(entry.name))) result.push(await readFile(path, 'utf8'))
      }
      return result
    }
    const original = [
      ...new Set(
        Array.from(
          [
            ...(await texts(join(root, 'src'))),
            await readFile(join(root, 'scripts/approved-cms-content.mjs'), 'utf8'),
          ].join('\n'),
          (character) => character.codePointAt(0)
        )
      ),
    ].sort((a, b) => a! - b!)
    const corpus = await buildFontCorpus(root, 4)
    for (const weight of ['400', '900']) {
      const segments = corpus.segmentsByWeight[weight]
      const grouped = segments.flatMap((segment) => segment.codePoints)
      expect(new Set(grouped).size).toBe(grouped.length)
      expect(grouped.sort((a, b) => a - b)).toEqual(original)
      expect(segments.slice(0, 4).map((segment) => segment.name)).toEqual([
        'latin',
        'common',
        'home',
        'about',
      ])
      expect(
        segments
          .filter((segment) => segment.name.startsWith('remaining-'))
          .every((segment) => segment.codePoints.length <= 128)
      ).toBe(true)
    }
    expect(corpus.codePoints).toEqual(original)
  })
})
