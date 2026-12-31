/** Pure mosaic block-size curves and curated landscape slides for PixelDissolveReveal. */

export interface PixelPhotoSlide {
  readonly id: string
  readonly title: string
  readonly caption: string
  readonly imageUrl: string
  readonly alt?: string
}

export const DEFAULT_PIXEL_SLIDES: readonly PixelPhotoSlide[] = [
  {
    id: 'blue-horizon',
    title: 'Golden Tide Shore',
    caption: 'Turquoise surf washing onto warm sand',
    alt: 'Sunlit turquoise beach shore with gentle wave foam at golden hour',
    imageUrl: '/demo/image-accordion/blue-horizon.webp',
  },
  {
    id: 'jade-valley',
    title: 'Alpine Pine Dusk',
    caption: 'Sunset behind jagged peaks and spruce reflection',
    alt: 'Golden sunset behind a jagged mountain peak, pine forest, and alpine pond',
    imageUrl: '/demo/image-accordion/jade-valley.webp',
  },
  {
    id: 'amber-ridge',
    title: 'Glacial Valley Ridge',
    caption: 'Snow-covered peaks above a braided mountain river',
    alt: 'Snow-capped alpine range overlooking a braided glacial valley',
    imageUrl: '/demo/image-accordion/amber-ridge.webp',
  },
]

export const DEFAULT_PIXEL_SLIDES_VI: readonly PixelPhotoSlide[] = [
  {
    id: 'blue-horizon',
    title: 'Bờ biển bình minh',
    caption: 'Sóng xanh ngọc vỗ nhẹ trên bãi cát nắng',
    alt: 'Bờ biển xanh ngọc với bọt sóng nhẹ dưới nắng sớm',
    imageUrl: '/demo/image-accordion/blue-horizon.webp',
  },
  {
    id: 'jade-valley',
    title: 'Hoàng hôn rừng thông',
    caption: 'Mặt trời lặn sau đỉnh núi và hồ rừng thông',
    alt: 'Ánh hoàng hôn sau đỉnh núi răng cưa, rừng thông và mặt hồ tĩnh lặng',
    imageUrl: '/demo/image-accordion/jade-valley.webp',
  },
  {
    id: 'amber-ridge',
    title: 'Thung lũng núi tuyết',
    caption: 'Đỉnh núi phủ tuyết trên dòng sông băng uốn lượn',
    alt: 'Dãy núi phủ tuyết vươn cao trên thung lũng sông băng uốn lượn',
    imageUrl: '/demo/image-accordion/amber-ridge.webp',
  },
]

/**
 * Maps transition progress t in [0..1] to an effective pixel block size.
 * Peaks at maxBlock around the midpoint (t = 0.5) and resolves crisp at 0 & 1.
 */
export function computeDissolveBlockSize(progress: number, maxBlock: number): number {
  const clamped = Math.max(0, Math.min(1, progress))
  const safeMax = Math.max(4, Math.min(40, Math.round(maxBlock)))
  const bell = Math.sin(clamped * Math.PI)
  const raw = 1 + (safeMax - 1) * bell ** 1.25
  return Math.max(1, Math.round(raw))
}

/** Quantizes a normalized pointer brush distance [0..1] into discrete pixel block size. */
export function computeBrushBlockSize(distanceRatio: number, maxBlock: number): number {
  const clamped = Math.max(0, Math.min(1, distanceRatio))
  const intensity = 1 - clamped
  if (intensity <= 0.08) return 1
  const steps = [4, 8, 14, Math.max(18, Math.round(maxBlock))] as const
  const idx = Math.min(steps.length - 1, Math.floor(intensity * steps.length))
  return steps[idx] ?? 8
}
