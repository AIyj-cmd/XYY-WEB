export const NEWS_PAGE_SIZE = 10

export interface NewsPaginationInfo {
  basePath: string
  currentPage: number
  totalPages: number
}

export function parseNewsPageParam(raw: string | undefined): number | null {
  if (!raw || !/^[1-9]\d*$/.test(raw)) return null
  const parsed = Number.parseInt(raw, 10)
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null
}

export function newsPagePath(basePath: string, page: number): string {
  return page <= 1 ? basePath : `${basePath}/page/${page}`
}

export function totalNewsPages(totalCount: number, pageSize = NEWS_PAGE_SIZE): number {
  return Math.max(1, Math.ceil(totalCount / pageSize))
}

export function sliceNewsPage<T>(items: readonly T[], page: number, pageSize = NEWS_PAGE_SIZE) {
  const totalCount = items.length
  const totalPages = totalNewsPages(totalCount, pageSize)
  const start = (page - 1) * pageSize
  return {
    items: items.slice(start, start + pageSize),
    currentPage: page,
    totalPages,
    totalCount,
    valid: page >= 1 && page <= totalPages && totalCount > 0,
  }
}

export function summarizeMetaDescription(text: string, maxChars = 88): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= maxChars) return clean
  const clipped = clean.slice(0, maxChars)
  const boundary = Math.max(
    clipped.lastIndexOf('。'),
    clipped.lastIndexOf('；'),
    clipped.lastIndexOf('，')
  )
  if (boundary >= Math.floor(maxChars * 0.55)) return clipped.slice(0, boundary + 1)
  return `${clean.slice(0, maxChars - 1).replace(/[，、；：,\s]+$/, '')}。`
}
