import type { aboutGallery } from '@/i18n/about-gallery'

export type GalleryImageScene = keyof (typeof aboutGallery)['zh-CN']['images']

export interface GalleryImage {
  id: string
  src: string
  thumbnailSrc: string
  width: number
  height: number
  scene: GalleryImageScene
}

export const gallery = (
  id: number,
  width: number,
  height: number,
  scene: GalleryImageScene
): GalleryImage => ({
  id: `gallery-${String(id).padStart(3, '0')}`,
  src: `/about/gallery/gallery-${String(id).padStart(3, '0')}.webp`,
  thumbnailSrc: `/about/gallery-thumbnails/gallery-${String(id).padStart(3, '0')}.webp`,
  width,
  height,
  scene,
})
