export const GALLERY_CATEGORIES = [
  "Rooms",
  "Exterior",
  "Interior",
  "Restaurant",
  "Pool",
] as const

export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number]
