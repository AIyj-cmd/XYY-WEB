import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'

const split = vi.hoisted(() => vi.fn())
vi.mock('cn-font-split', () => ({ fontSplit: split }))
vi.mock('../../scripts/lib/font-cmap.mjs', () => ({
  sourceFontCodePoints: () => new Set([65, 0x4e00]),
}))
import { generateFontBundle } from '../../scripts/lib/font-generator.mjs'

const workspaces: string[] = []
afterEach(async () => {
  split.mockReset()
  await Promise.all(workspaces.splice(0).map((path) => rm(path, { recursive: true, force: true })))
})

async function fixture(omitGlyph = false) {
  const root = await mkdtemp(join(tmpdir(), 'xyy-font-unit-'))
  workspaces.push(root)
  await writeFile(join(root, 'source.ttf'), 'font input fixture')
  const outputRoot = join(root, 'output')
  await mkdir(outputRoot)
  split.mockImplementation(async ({ outDir }: { outDir: string }) => {
    const entries = [
      ['latin', 'U+41', 'small'],
      ['home', 'U+4E00', 'larger font fixture'],
      ['unused', 'U+9FFF', 'unused full font'],
    ]
    await writeFile(
      join(outDir, 'result.css'),
      entries
        .filter(([name]) => !omitGlyph || name !== 'home')
        .map(
          ([name, range]) =>
            `@font-face{font-family:"Alibaba PuHuiTi";src:url("./${name}.woff2");font-weight:400;font-display:optional;unicode-range:${range};}`
        )
        .join('')
    )
    for (const [name, , bytes] of entries) await writeFile(join(outDir, `${name}.woff2`), bytes)
  })
  const options = {
    job: { name: 'puhuiti-400', source: 'source.ttf', weight: '400' },
    outputRoot,
    fontPackageRoot: root,
    corpusCodePoints: [65, 0x4e00],
    corpusSegments: [
      { name: 'latin', codePoints: [65] },
      { name: 'home', codePoints: [0x4e00] },
    ],
    corpusHash: 'fixture-hash',
    manifestVersion: 4,
  }
  return { options, directory: join(outputRoot, 'puhuiti-400') }
}

describe('font bundle publication and cache validation', () => {
  it('keeps multiple faces, validates glyph coverage, and reuses a complete cache', async () => {
    const f = await fixture()
    await generateFontBundle(f.options)
    const css = await readFile(join(f.directory, 'result.css'), 'utf8')
    expect(css.match(/@font-face/g)).toHaveLength(2)
    expect(css).toContain('font-display:optional')
    expect(css).toContain('home.woff2')
    expect(css).not.toContain('unused.woff2')
    await expect(readFile(join(f.directory, 'unused.woff2'))).rejects.toThrow()
    const manifest = JSON.parse(await readFile(join(f.directory, 'manifest.json'), 'utf8'))
    expect(manifest.faces.map((entry: { codePoints: number[] }) => entry.codePoints)).toEqual([
      [65],
      [0x4e00],
    ])
    expect(manifest.unsupportedCodePoints).toEqual([])
    await generateFontBundle(f.options)
    expect(split).toHaveBeenCalledOnce()
    expect(split.mock.calls[0][0].subsets).toEqual([[65], [0x4e00]])
  })
  it.each(['font', 'css'])(
    'regenerates a corrupt %s even when the corpus hash is unchanged',
    async (kind) => {
      const f = await fixture()
      await generateFontBundle(f.options)
      await writeFile(join(f.directory, kind === 'font' ? 'home.woff2' : 'result.css'), 'corrupt')
      await generateFontBundle(f.options)
      expect(split).toHaveBeenCalledTimes(2)
    }
  )
  it('fails explicitly when a required glyph is absent', async () => {
    const f = await fixture(true)
    await expect(generateFontBundle(f.options)).rejects.toThrow('Font corpus coverage missing')
    await expect(readFile(join(f.directory, 'result.css'))).rejects.toThrow()
  })
})
