export const DOCX_LIMITS = {
  compressedBytes: 12 * 1024 * 1024,
  entries: 300,
  expandedBytes: 24 * 1024 * 1024,
  compressionRatio: 100,
  images: 12,
  imageBytes: 5 * 1024 * 1024,
  conversionMs: 10_000,
} as const

export const NEWS_CATEGORIES = ['行业资讯', '物流干货', '政策解读', '新亦源动态'] as const
export type NewsCategory = (typeof NEWS_CATEGORIES)[number]

export type ImportedImage = {
  key: string
  bytes: Uint8Array
  contentType: 'image/jpeg' | 'image/png' | 'image/gif' | 'image/webp'
  filename: string
  alt: string
}

export type ImportedDraft = {
  title: string
  slug: string
  category: NewsCategory
  summary: string
  html: string
  images: ImportedImage[]
  warnings: string[]
}

export type CreateState =
  | { kind: 'idle' }
  | { kind: 'uploading'; uploaded: string[] }
  | { kind: 'creating'; uploaded: string[] }
  | { kind: 'unknown'; uploaded: string[]; uploadedFiles: UploadedImage[]; message: string }
  | { kind: 'failed'; uploaded: string[]; uploadedFiles: UploadedImage[]; message: string }
  | { kind: 'created'; id: string | number }

export type UploadedImage = { id: string; url: string }
