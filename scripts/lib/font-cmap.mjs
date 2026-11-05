// Read the preferred Unicode cmap of the source TTF. A missing source glyph must
// not be advertised as covered merely because the splitter emits its CSS range.
export function sourceFontCodePoints(buffer) {
  const tableCount = buffer.readUInt16BE(4)
  let cmap
  for (let index = 0; index < tableCount; index++) {
    const entry = 12 + index * 16
    if (buffer.toString('ascii', entry, entry + 4) === 'cmap') cmap = buffer.readUInt32BE(entry + 8)
  }
  if (cmap === undefined) throw new Error('Source font has no cmap')
  const count = buffer.readUInt16BE(cmap + 2)
  const records = []
  for (let index = 0; index < count; index++) {
    const entry = cmap + 4 + index * 8
    records.push({
      platform: buffer.readUInt16BE(entry),
      encoding: buffer.readUInt16BE(entry + 2),
      offset: cmap + buffer.readUInt32BE(entry + 4),
    })
  }
  // Same preference as fontTools' getBestCmap: full Unicode before BMP.
  const preference = [
    [3, 10],
    [0, 6],
    [0, 4],
    [3, 1],
    [0, 3],
    [0, 2],
    [0, 1],
    [0, 0],
  ]
  const record = preference
    .map(([platform, encoding]) =>
      records.find(
        (entry) =>
          entry.platform === platform &&
          entry.encoding === encoding &&
          [4, 12].includes(buffer.readUInt16BE(entry.offset))
      )
    )
    .find(Boolean)
  if (!record) throw new Error('Source font has no supported Unicode cmap')
  const start = record.offset
  const points = new Set()
  if (buffer.readUInt16BE(start) === 12) {
    const groups = buffer.readUInt32BE(start + 12)
    for (let index = 0; index < groups; index++) {
      const entry = start + 16 + index * 12
      const first = buffer.readUInt32BE(entry),
        last = buffer.readUInt32BE(entry + 4),
        glyph = buffer.readUInt32BE(entry + 8)
      if (last < first || last > 0x10ffff) throw new Error('Invalid source font cmap range')
      for (let point = first; point <= last; point++) if (glyph + point - first) points.add(point)
    }
  } else {
    const segments = buffer.readUInt16BE(start + 6) / 2
    const ends = start + 14,
      starts = ends + segments * 2 + 2,
      deltas = starts + segments * 2,
      offsets = deltas + segments * 2
    for (let index = 0; index < segments; index++) {
      const first = buffer.readUInt16BE(starts + index * 2),
        last = buffer.readUInt16BE(ends + index * 2)
      const delta = buffer.readInt16BE(deltas + index * 2),
        offset = buffer.readUInt16BE(offsets + index * 2)
      for (let point = first; point <= last && point < 0xffff; point++) {
        const glyph = offset
          ? buffer.readUInt16BE(offsets + index * 2 + offset + (point - first) * 2)
          : point
        if (offset && glyph === 0) continue
        if ((glyph + delta) & 0xffff) points.add(point)
      }
    }
  }
  return points
}
