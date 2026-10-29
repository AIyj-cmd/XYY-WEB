import type { APIRoute } from 'astro'

import {
  fetchPublishedDirectusAsset,
  isDirectusFileId,
  parseCmsImageVariant,
} from '@/lib/directus-assets'

export const prerender = false

export const GET: APIRoute = async ({ params, request, url }) => {
  const fileId = params.id || ''
  if (!isDirectusFileId(fileId)) return new Response(null, { status: 404 })
  const variant = parseCmsImageVariant(url.searchParams)
  if (variant === null) return new Response(null, { status: 404 })
  try {
    return await fetchPublishedDirectusAsset(
      fileId,
      request.headers,
      fetch,
      request.signal,
      variant
    )
  } catch {
    return new Response(null, { status: 503 })
  }
}
