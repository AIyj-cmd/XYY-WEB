import { measureUrl, targetUrl } from './perf-http.mjs'

function decodeXml(value) {
  return value
    .trim()
    .replace(/^<!\[CDATA\[([\s\S]*)\]\]>$/, '$1')
    .replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_, entity) => {
      if (entity.startsWith('#x')) return String.fromCodePoint(parseInt(entity.slice(2), 16))
      if (entity.startsWith('#')) return String.fromCodePoint(Number(entity.slice(1)))
      return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[entity]
    })
}

export function parseSitemap(xml) {
  if (/<!DOCTYPE|<!ENTITY/i.test(xml)) throw new Error('Sitemap declarations are not supported')
  const root = xml.match(/<(?:[\w-]+:)?(urlset|sitemapindex)\b[^>]*>/)?.[1]
  if (!root || !new RegExp(`</(?:[\\w-]+:)?${root}\\s*>`).test(xml)) {
    throw new Error('Invalid sitemap document')
  }
  const locations = [
    ...xml.matchAll(/<(?:[\w-]+:)?loc\b[^>]*>([\s\S]*?)<\/(?:[\w-]+:)?loc\s*>/g),
  ].map((match) => decodeXml(match[1]))
  if (!locations.length || locations.some((location) => !location)) {
    throw new Error('Sitemap has no usable locations')
  }
  return { index: root === 'sitemapindex', locations }
}

export async function discoverPages({
  origin,
  sitemap = '/sitemap.xml',
  sitemapOrigin = origin,
  timeoutMs = 15_000,
}) {
  const visited = new Set()
  const pages = new Set()
  async function visit(value, depth) {
    const url = targetUrl(value, origin, sitemapOrigin)
    if (visited.has(url)) return
    if (depth > 5 || visited.size >= 25) throw new Error('Sitemap recursion limit exceeded')
    visited.add(url)
    const response = await measureUrl(url, { timeoutMs, maxBytes: 4_194_304 })
    if (response.error) throw new Error(`Sitemap request failed: ${response.error}`)
    const document = parseSitemap(response.body)
    for (const location of document.locations) {
      const target = targetUrl(location, origin, sitemapOrigin)
      if (document.index) await visit(target, depth + 1)
      else pages.add(target)
      if (pages.size > 5_000) throw new Error('Sitemap page limit exceeded')
    }
  }
  await visit(sitemap, 0)
  return [...pages]
}
