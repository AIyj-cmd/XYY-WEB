import { createHash, randomUUID } from 'node:crypto'
import { readFile, rename, writeFile } from 'node:fs/promises'
import { basename, dirname, join, resolve } from 'node:path'
import sharp from 'sharp'

const projectRoot = resolve(import.meta.dirname, '..')
const checkOnly = process.argv.includes('--check')
const posters = [
  ['introduce-poster.jpg', 'introduce-poster.webp'],
  [
    'videos/warehouse-sections-20260911/01-overview-clean-20260921.jpg',
    'videos/warehouse-sections-20260911/01-overview-clean-20260921.webp',
  ],
  [
    'videos/warehouse-sections-20260911/02-storage.jpg',
    'videos/warehouse-sections-20260911/02-storage.webp',
  ],
  [
    'videos/warehouse-sections-20260911/03-picking.jpg',
    'videos/warehouse-sections-20260911/03-picking.webp',
  ],
  [
    'videos/warehouse-sections-20260911/04-inspection.jpg',
    'videos/warehouse-sections-20260911/04-inspection.webp',
  ],
  [
    'videos/warehouse-sections-20260911/05-refurbishment.jpg',
    'videos/warehouse-sections-20260911/05-refurbishment.webp',
  ],
  [
    'videos/warehouse-sections-20260911/06-packing.jpg',
    'videos/warehouse-sections-20260911/06-packing.webp',
  ],
]

const hash = (bytes) => createHash('sha256').update(bytes).digest('hex')

async function encode(source) {
  const metadata = await sharp(source).metadata()
  if (!metadata.width || !metadata.height) throw new Error(`poster_dimensions_missing:${source}`)
  const bytes = await sharp(source).webp({ quality: 85, effort: 6 }).toBuffer()
  const output = await sharp(bytes).metadata()
  if (
    output.format !== 'webp' ||
    output.width !== metadata.width ||
    output.height !== metadata.height
  )
    throw new Error(`poster_metadata_mismatch:${source}`)
  return { bytes, width: metadata.width, height: metadata.height }
}

async function writeAtomically(destination, bytes) {
  const temporary = join(dirname(destination), `.${basename(destination)}.${randomUUID()}.tmp`)
  await writeFile(temporary, bytes)
  await rename(temporary, destination)
}

async function main() {
  const results = []
  for (const [sourcePath, outputPath] of posters) {
    const source = join(projectRoot, 'public', sourcePath)
    const destination = join(projectRoot, 'public', outputPath)
    const sourceBytes = await readFile(source)
    const { bytes, width, height } = await encode(source)
    if (checkOnly) {
      const actual = await readFile(destination)
      if (!actual.equals(bytes)) throw new Error(`poster_output_differs:${outputPath}`)
    } else await writeAtomically(destination, bytes)
    results.push({
      sourcePath,
      outputPath,
      width,
      height,
      sourceBytes: sourceBytes.length,
      outputBytes: bytes.length,
      sourceHash: hash(sourceBytes),
      outputHash: hash(bytes),
    })
  }
  for (const result of results)
    console.log(
      `${result.outputPath} ${result.width}x${result.height} ${result.sourceBytes}->${result.outputBytes} ${result.sourceHash.slice(0, 12)} ${result.outputHash.slice(0, 12)}`
    )
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error))
  process.exitCode = 1
})
