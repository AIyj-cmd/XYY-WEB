import { pageFontCorpus } from './font-page-corpus.mjs'

export function createFontSegments(codePoints, weight, corpusText) {
  const hints = pageFontCorpus[weight]
  if (!hints) throw new Error(`Unsupported font weight: ${weight}`)
  const points = (text) => new Set(Array.from(text, (character) => character.codePointAt(0)))
  const home = points(hints.home)
  const about = points(hints.about)
  const groups = { latin: [], common: [], home: [], about: [] }
  const remaining = []
  for (const point of codePoints) {
    const name =
      point <= 0x2ff
        ? 'latin'
        : home.has(point) && about.has(point)
          ? 'common'
          : home.has(point)
            ? 'home'
            : about.has(point)
              ? 'about'
              : undefined
    if (name) groups[name].push(point)
    else remaining.push(point)
  }
  // Non-route corpus is frequency-ranked and bounded, so newly used CMS glyphs
  // cannot activate one giant remainder font. Route groups remain semantic.
  const frequency = new Map()
  for (const character of corpusText) {
    const point = character.codePointAt(0)
    frequency.set(point, (frequency.get(point) ?? 0) + 1)
  }
  remaining.sort((a, b) => (frequency.get(b) ?? 0) - (frequency.get(a) ?? 0) || a - b)
  for (let index = 0; index < remaining.length; index += 128) {
    groups[`remaining-${index / 128 + 1}`] = remaining
      .slice(index, index + 128)
      .sort((a, b) => a - b)
  }
  const segments = Object.entries(groups)
    .filter(([, values]) => values.length)
    .map(([name, values]) => ({ name, codePoints: values }))
  const merged = segments.flatMap((segment) => segment.codePoints)
  if (merged.length !== codePoints.length || new Set(merged).size !== codePoints.length) {
    throw new Error('Font semantic partitions must cover the complete corpus exactly once')
  }
  return segments
}
