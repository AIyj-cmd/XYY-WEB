import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'

const immutableCache = 'public, max-age=31536000, immutable'
const STATIC_ASSET_CACHE_MARK = Symbol('staticAssetCache')
const generatedImageName =
  /^(?:[a-z0-9-]+-w[1-9]\d*|share-(?:zh-CN|en))-([a-f0-9]{12})\.(?:webp|png)$/
const directusFileId = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function hasPrivateCacheDirective(value) {
  return /(?:^|,)\s*(?:private|no-cache|no-store)(?:\s|,|=|$)/i.test(value)
}

function hasPublicCacheDirective(value) {
  return /(?:^|,)\s*public(?:\s|,|$)/i.test(value)
}

function isPublicCmsAsset(path) {
  const match = path.match(/^\/api\/cms-assets\/([^/]+)$/)
  return Boolean(match && directusFileId.test(match[1]))
}

export function preservesPublicResourceCache({
  method,
  path,
  statusCode,
  contentType,
  cacheControl,
  hasSetCookie,
  response,
}) {
  const safeMethod = method === 'GET' || method === 'HEAD'
  const successful = (statusCode >= 200 && statusCode < 300) || statusCode === 304
  if (
    !safeMethod ||
    !successful ||
    (statusCode !== 304 && !contentType) ||
    /^text\/html(?:;|$)/i.test(contentType) ||
    hasSetCookie ||
    hasPrivateCacheDirective(cacheControl)
  )
    return false
  return (
    Boolean(response[STATIC_ASSET_CACHE_MARK]) ||
    (isPublicCmsAsset(path) && hasPublicCacheDirective(cacheControl))
  )
}

export function createStaticAssetCacheHeaders(clientDirectory) {
  const generatedDirectory = resolve(clientDirectory, 'media/seo-v1')
  const verifiedVersions = new Map()

  function isVerifiedGeneratedImage(filePath, stat) {
    if (dirname(filePath) !== generatedDirectory) return false
    const match = basename(filePath).match(generatedImageName)
    if (!match) return false

    // Express already supplies this stat. Read/hash only a candidate's first request or change.
    const version = `${stat.dev}:${stat.ino}:${stat.size}:${stat.mtimeMs}:${stat.ctimeMs}`
    const cached = verifiedVersions.get(filePath)
    if (cached?.version === version) return cached.verified
    let verified = false
    try {
      const hash = createHash('sha256').update(readFileSync(filePath)).digest('hex')
      verified = hash.startsWith(match[1])
    } catch {
      // A concurrently removed/unreadable file must never receive immutable caching.
    }
    verifiedVersions.set(filePath, { version, verified })
    return verified
  }

  return (res, filePath, stat) => {
    const absolutePath = resolve(filePath)
    if (/_astro\//.test(filePath) || isVerifiedGeneratedImage(absolutePath, stat)) {
      res.setHeader('Cache-Control', immutableCache)
      res[STATIC_ASSET_CACHE_MARK] = true
    } else if (/\.(woff2?|ttf|otf|eot)$/.test(filePath)) {
      res.setHeader('Cache-Control', 'public, max-age=31536000')
      res[STATIC_ASSET_CACHE_MARK] = true
    } else if (/\.(png|jpg|jpeg|webp|avif|svg|gif|ico|mp4|webm)$/.test(filePath)) {
      res.setHeader('Cache-Control', 'public, max-age=604800')
      res[STATIC_ASSET_CACHE_MARK] = true
    }
  }
}
