export const cmsImageVariants = {
  'news-card-480': { width: 480, quality: 72 },
  'news-card-768': { width: 768, quality: 76 },
  'news-article-original': { quality: 80 },
  'news-article-640': { width: 640, quality: 76 },
  'news-article-960': { width: 960, quality: 78 },
  'news-article-1200': { width: 1200, quality: 80 },
} as const

export type CmsImageVariant = keyof typeof cmsImageVariants

export const isCmsImageVariant = (value: string): value is CmsImageVariant =>
  Object.hasOwn(cmsImageVariants, value)

export function cmsImageUrl(fileId: string, variant?: CmsImageVariant) {
  const url = `/api/cms-assets/${fileId}`
  return variant ? `${url}?variant=${variant}` : url
}

export function cmsImageSrcSet(fileId: string, variants: readonly CmsImageVariant[]) {
  return variants
    .flatMap((variant) => {
      const specification = cmsImageVariants[variant]
      const width = 'width' in specification ? specification.width : undefined
      return width ? `${cmsImageUrl(fileId, variant)} ${width}w` : []
    })
    .join(', ')
}
