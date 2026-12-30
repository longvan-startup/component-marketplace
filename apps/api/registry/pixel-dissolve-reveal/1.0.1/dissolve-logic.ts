/** Pure mosaic block-size curve and plate-switching helpers for PixelDissolveReveal. */

export interface PixelPhotoSlide {
  readonly id: string
  readonly title: string
  readonly caption: string
  readonly imageUrl: string
}

export const DEFAULT_PIXEL_SLIDES: readonly PixelPhotoSlide[] = [
  {
    id: 'blue-horizon',
    title: 'Blue Horizon',
    caption: 'Glacial alpine ridge at first light',
    imageUrl: '/demo/image-accordion/blue-horizon.webp',
  },
  {
    id: 'jade-valley',
    title: 'Jade Valley',
    caption: 'Misty evergreen valley after rain',
    imageUrl: '/demo/image-accordion/jade-valley.webp',
  },
  {
    id: 'amber-ridge',
    title: 'Amber Ridge',
    caption: 'Warm golden slopes above the clouds',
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
  // Quantize to clean retro step sizes so blocks snap crisply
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
