import { gallery, type GalleryImage, type GalleryImageScene } from './gallery-image'

export type { GalleryImage, GalleryImageScene } from './gallery-image'

function galleryGroup<const Ids extends readonly number[]>(
  ids: Ids,
  width: number,
  height: number,
  scene: GalleryImageScene
) {
  // Each listed ID contributes exactly one image, in input order.
  return ids.map((id) => gallery(id, width, height, scene)) as { [I in keyof Ids]: GalleryImage }
}

function inCatalogOrder<const Images extends GalleryImage[]>(images: Images): Readonly<Images> {
  const numberOf = (image: GalleryImage) => Number(image.id.slice('gallery-'.length))
  images.sort((left, right) => numberOf(left) - numberOf(right))
  return images
}

export const galleryCatalog = inCatalogOrder([
  ...galleryGroup([93, 102, 120, 122], 1280, 960, 'activity'),
  ...galleryGroup([49, 100, 116], 640, 1280, 'archive'),
  gallery(112, 720, 1280, 'archive'),
  gallery(58, 911, 1280, 'archive'),
  gallery(60, 941, 1280, 'archive'),
  gallery(29, 959, 1280, 'archive'),
  ...galleryGroup(
    [2, 10, 13, 14, 15, 16, 28, 30, 36, 56, 68, 84, 94, 95, 99, 150, 151, 152, 154, 157, 159],
    960,
    1280,
    'archive'
  ),
  gallery(124, 969, 1280, 'archive'),
  gallery(62, 1017, 1280, 'archive'),
  gallery(160, 1033, 1280, 'archive'),
  gallery(19, 1080, 1080, 'archive'),
  gallery(125, 1103, 827, 'archive'),
  gallery(158, 1206, 1056, 'archive'),
  gallery(114, 1217, 913, 'archive'),
  gallery(88, 1255, 941, 'archive'),
  gallery(113, 1280, 590, 'archive'),
  ...galleryGroup([3, 61], 1280, 720, 'archive'),
  gallery(59, 1280, 853, 'archive'),
  gallery(54, 1280, 907, 'archive'),
  gallery(81, 1280, 935, 'archive'),
  ...galleryGroup(
    [
      1, 4, 5, 6, 7, 8, 9, 24, 50, 51, 53, 55, 65, 69, 70, 72, 73, 74, 78, 82, 89, 91, 98, 104, 108,
      149,
    ],
    1280,
    960,
    'archive'
  ),
  gallery(31, 1280, 961, 'archive'),
  gallery(90, 1280, 964, 'archive'),
  gallery(52, 1280, 968, 'archive'),
  gallery(96, 1280, 995, 'archive'),
  gallery(155, 1280, 1089, 'archive'),
  gallery(57, 1280, 1093, 'archive'),
  gallery(47, 1280, 1280, 'archive'),
  ...galleryGroup([20, 35], 960, 1280, 'awards'),
  gallery(64, 1280, 720, 'awards'),
  gallery(115, 1280, 960, 'cake'),
  ...galleryGroup([148, 153], 960, 1280, 'event-speaker'),
  ...galleryGroup([12, 21], 1280, 960, 'food'),
  ...galleryGroup([126, 127, 132], 1280, 960, 'garment-care'),
  gallery(26, 1280, 960, 'lounge'),
  gallery(11, 961, 1280, 'meal'),
  ...galleryGroup([23, 25, 27, 48, 97, 105, 106, 111], 1280, 960, 'meal'),
  ...galleryGroup([63, 117], 1280, 960, 'meeting'),
  gallery(77, 1280, 960, 'outdoor-team'),
  gallery(109, 1280, 590, 'outdoors'),
  gallery(87, 1280, 720, 'outdoors'),
  gallery(119, 1280, 960, 'outdoors'),
  gallery(143, 960, 1280, 'sewing'),
  ...galleryGroup([22, 76, 156], 1280, 960, 'team'),
  ...galleryGroup([86, 92, 110], 1280, 960, 'team-work'),
  ...galleryGroup(
    [38, 39, 40, 41, 42, 43, 44, 45, 46, 66, 67, 71, 75, 79, 80, 121],
    1280,
    960,
    'training'
  ),
  ...galleryGroup([128, 129, 130, 131, 133, 145, 146], 1280, 960, 'warehouse'),
  ...galleryGroup([17, 18], 960, 1280, 'warehouse-team'),
  ...galleryGroup([37, 83, 107, 118, 147], 1280, 960, 'warehouse-team'),
  ...galleryGroup([134, 135, 136, 140, 141], 960, 1280, 'warehouse-work'),
  ...galleryGroup([137, 138, 139, 142], 960, 1280, 'workshop'),
  gallery(144, 1280, 960, 'workshop'),
  ...galleryGroup([85, 101, 103, 123], 1280, 960, 'workshop-training'),
])

export type GalleryImageId = (typeof galleryCatalog)[number]['id']
export const galleryImageById = Object.fromEntries(
  galleryCatalog.map((image) => [image.id, image])
) as Record<GalleryImageId, (typeof galleryCatalog)[number]>
