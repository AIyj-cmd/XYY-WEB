import { access, mkdir, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { fontSplit } from 'cn-font-split'
import { selectCorpusFaces } from './font-ranges.mjs'
import { sourceFontCodePoints } from './font-cmap.mjs'

async function hasGeneratedFont(directory, weight, corpusHash, manifestVersion) {
  try {
    const css = await readFile(join(directory, 'result.css'), 'utf8')
    const manifest = JSON.parse(await readFile(join(directory, 'manifest.json'), 'utf8'))
    if (
      manifest.version !== manifestVersion ||
      manifest.corpusHash !== corpusHash ||
      manifest.weight !== weight
    )
      return false
    const unsupported = new Set(manifest.sourceUnsupportedCodePoints)
    const points = manifest.segments
      .flatMap((segment) => segment.codePoints)
      .filter((point) => !unsupported.has(point))
    const selected = selectCorpusFaces(css, points)
    if (selected.unsupportedCodePoints.length || selected.faces.length !== manifest.faces.length)
      return false
    for (const face of selected.faces) {
      const expected = manifest.faces.find((entry) => entry.file === face.file)
      const bytes = await readFile(join(directory, face.file))
      if (
        !expected ||
        JSON.stringify(face.codePoints) !== JSON.stringify(expected.codePoints) ||
        createHash('sha256').update(bytes).digest('hex') !== expected.sha256
      )
        return false
    }
    return true
  } catch {
    return false
  }
}

export async function generateFontBundle({
  job,
  outputRoot,
  fontPackageRoot,
  corpusCodePoints,
  corpusSegments,
  corpusHash,
  manifestVersion,
}) {
  const { name, source, weight } = job
  const targetDirectory = join(outputRoot, name)
  if (await hasGeneratedFont(targetDirectory, weight, corpusHash, manifestVersion)) {
    console.log(`Font shards ready: ${name}`)
    return
  }

  const temporaryDirectory = join(outputRoot, `.${name}-${process.pid}`)
  await rm(temporaryDirectory, { recursive: true, force: true })
  await mkdir(temporaryDirectory, { recursive: true })

  try {
    const sourceBuffer = await readFile(join(fontPackageRoot, source))
    const sourcePoints = sourceFontCodePoints(sourceBuffer)
    const supportedPoints = corpusCodePoints.filter((point) => sourcePoints.has(point))
    const sourceUnsupportedCodePoints = corpusCodePoints.filter((point) => !sourcePoints.has(point))
    await fontSplit({
      input: new Uint8Array(sourceBuffer.buffer, sourceBuffer.byteOffset, sourceBuffer.byteLength),
      outDir: temporaryDirectory,
      subsets: corpusSegments.map((segment) => segment.codePoints),
      languageAreas: false,
      autoSubset: false,
      // Avoid expanding shards with every optional feature's alternate glyphs.
      // The splitter still retains applicable kern/liga tables and source outlines.
      fontFeature: false,
      reduceMins: false,
      maxAllowSubsetsCount: 64,
      css: {
        fontFamily: 'Alibaba PuHuiTi',
        fontWeight: weight,
        fontStyle: 'normal',
        fontDisplay: 'optional',
        localFamily: ['Alibaba PuHuiTi'],
        compress: true,
      },
      reporter: false,
      testHtml: false,
    })

    const selected = selectCorpusFaces(
      await readFile(join(temporaryDirectory, 'result.css'), 'utf8'),
      supportedPoints
    )
    if (selected.unsupportedCodePoints.length)
      throw new Error(`Font corpus coverage missing: ${selected.unsupportedCodePoints.join(',')}`)
    await writeFile(
      join(temporaryDirectory, 'result.css'),
      selected.faces.map((face) => face.css).join('\n') + '\n'
    )
    const retained = new Set(selected.faces.map((face) => face.file))
    for (const file of await readdir(temporaryDirectory)) {
      if (file.endsWith('.woff2') && !retained.has(file)) await rm(join(temporaryDirectory, file))
    }
    const faces = await Promise.all(
      selected.faces.map(async (face) => ({
        file: face.file,
        codePoints: face.codePoints,
        bytes: (await stat(join(temporaryDirectory, face.file))).size,
        sha256: createHash('sha256')
          .update(await readFile(join(temporaryDirectory, face.file)))
          .digest('hex'),
      }))
    )
    await rm(join(temporaryDirectory, 'index.proto'), { force: true })

    const generatedFiles = await readdir(temporaryDirectory)
    const hasUsableBundle = await access(join(temporaryDirectory, 'result.css')).then(
      () => generatedFiles.some((file) => file.endsWith('.woff2')),
      () => false
    )
    if (!hasUsableBundle) throw new Error(`cn-font-split did not create a usable ${name} bundle`)

    await writeFile(
      join(temporaryDirectory, 'manifest.json'),
      `${JSON.stringify(
        {
          version: manifestVersion,
          corpusHash,
          codePointCount: corpusCodePoints.length,
          supportedCodePointCount: supportedPoints.length,
          sourceUnsupportedCodePoints,
          weight,
          segments: corpusSegments,
          faces,
          unsupportedCodePoints: selected.unsupportedCodePoints,
        },
        null,
        2
      )}\n`
    )

    await rm(targetDirectory, { recursive: true, force: true })
    await rename(temporaryDirectory, targetDirectory)
    console.log(`Generated font shards: ${name}`)
  } catch (error) {
    await rm(temporaryDirectory, { recursive: true, force: true })
    throw error
  }
}
