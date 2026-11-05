export function parseUnicodeRange(value) {
  const points = new Set()
  for (const part of value.split(',')) {
    const match = part.trim().match(/^U\+([\dA-F]+)(?:-([\dA-F]+))?$/i)
    if (!match) throw new Error(`Invalid font unicode range: ${part}`)
    const first = Number.parseInt(match[1], 16)
    const last = Number.parseInt(match[2] ?? match[1], 16)
    if (last < first || last > 0x10ffff) throw new Error(`Invalid font unicode range: ${part}`)
    for (let point = first; point <= last; point++) points.add(point)
  }
  return points
}

export function unicodeRange(points) {
  const sorted = [...new Set(points)].sort((a, b) => a - b)
  const ranges = []
  for (let index = 0; index < sorted.length; index++) {
    const first = sorted[index]
    let last = first
    while (sorted[index + 1] === last + 1) last = sorted[++index]
    const hex = (point) => point.toString(16).toUpperCase()
    ranges.push(`U+${hex(first)}${last === first ? '' : `-${hex(last)}`}`)
  }
  return ranges.join(',')
}

export function selectCorpusFaces(css, corpusCodePoints) {
  const corpus = new Set(corpusCodePoints)
  const seen = new Set()
  const faces = []
  for (const match of css.matchAll(/@font-face\{[^}]+\}/g)) {
    const file = match[0].match(/url\("\.\/([^/]+\.woff2)"\)/)?.[1]
    const range = match[0].match(/unicode-range:([^;}]+)/)?.[1]
    if (!file || !range) throw new Error('Font face is missing a file or unicode range')
    const points = [...parseUnicodeRange(range)].filter((point) => corpus.has(point))
    for (const point of points) {
      if (seen.has(point)) throw new Error(`Overlapping font unicode range: ${point}`)
      seen.add(point)
    }
    if (points.length)
      faces.push({ file, codePoints: points, css: match[0].replace(range, unicodeRange(points)) })
  }
  if (!faces.length) throw new Error('Font splitter produced no corpus faces')
  return { faces, unsupportedCodePoints: corpusCodePoints.filter((point) => !seen.has(point)) }
}
