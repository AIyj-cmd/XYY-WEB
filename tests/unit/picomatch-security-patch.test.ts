import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { expect, it } from 'vitest'

const requireFromProject = createRequire(import.meta.url)
const picomatch = requireFromProject('picomatch') as (pattern: string) => (input: string) => boolean

it('locks every picomatch consumer to the reviewed local parser', () => {
  const lock = requireFromProject('../../package-lock.json') as {
    packages: Record<string, { resolved?: string; link?: boolean }>
  }
  const installations = Object.keys(lock.packages).filter((path) =>
    path.endsWith('node_modules/picomatch')
  )
  expect(installations).toEqual(['node_modules/picomatch'])
  expect(lock.packages['node_modules/picomatch']).toMatchObject({
    resolved: 'scripts/vendor/picomatch',
    link: true,
  })

  const parser = requireFromProject.resolve('picomatch/lib/parse.js')
  for (const consumer of ['astro', 'anymatch', 'vite', 'tinyglobby', 'vitest']) {
    const requireFromConsumer = createRequire(
      requireFromProject.resolve(`${consumer}/package.json`)
    )
    expect(requireFromConsumer.resolve('picomatch/lib/parse.js')).toBe(parser)
  }
  expect(createHash('sha256').update(readFileSync(parser)).digest('hex')).toBe(
    '53bd0a593ad8d88a7338f9c13706178e8a3de55a3684293d2f15e9b1b4160a51'
  )
})

it('rejects both repeating extglob operators', () => {
  expect(() => picomatch('+(photo).webp')).toThrow('Repeated extglobs are disabled')
  expect(() => picomatch('*(draft).webp')).toThrow('Repeated extglobs are disabled')
})

it('preserves ordinary asset globs and anymatch path handling', () => {
  const matchAsset = picomatch('assets/**/*.{webp,png}')
  expect(matchAsset('assets/about/photo.webp')).toBe(true)
  expect(matchAsset('assets/about/notes.txt')).toBe(false)
  expect(picomatch('@(front|back).webp')('front.webp')).toBe(true)

  const anymatch = requireFromProject('anymatch') as (patterns: string[], path: string) => boolean
  const patterns = ['**/*.webp', '!**/drafts/**']
  expect(anymatch(patterns, 'assets\\about\\photo.webp')).toBe(true)
  expect(anymatch(patterns, 'assets/drafts/photo.webp')).toBe(false)
})
