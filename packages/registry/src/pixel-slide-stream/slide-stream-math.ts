/**
 * Pure marquee geometry and deterministic pixel-dissolve / materialization
 * physics for PixelSlideStream (right-to-left card conveyor).
 */

export interface PixelSlideCard {
  readonly id: string
  readonly title: string
  readonly subtitle: string
  readonly imageUrl: string
  readonly fallbackFrom: string
  readonly fallbackTo: string
}

export const DEFAULT_SLIDE_CARDS: readonly PixelSlideCard[] = [
  {
    id: 'amber-ridge',
    title: 'Amber Ridge',
    subtitle: '01 · GOLDEN ALPINE',
    imageUrl: '/demo/image-accordion/amber-ridge.webp',
    fallbackFrom: '#b45309',
    fallbackTo: '#451a03',
  },
  {
    id: 'blue-horizon',
    title: 'Blue Horizon',
    subtitle: '02 · PACIFIC DAWN',
    imageUrl: '/demo/image-accordion/blue-horizon.webp',
    fallbackFrom: '#0284c7',
    fallbackTo: '#0c4a6e',
  },
  {
    id: 'rose-canyon',
    title: 'Rose Canyon',
    subtitle: '03 · DUSK SANDSTONE',
    imageUrl: '/demo/image-accordion/rose-canyon.webp',
    fallbackFrom: '#be123c',
    fallbackTo: '#4c0519',
  },
  {
    id: 'jade-valley',
    title: 'Jade Valley',
    subtitle: '04 · MISTY HIGHLANDS',
    imageUrl: '/demo/image-accordion/jade-valley.webp',
    fallbackFrom: '#047857',
    fallbackTo: '#064e3b',
  },
  {
    id: 'violet-dunes',
    title: 'Violet Dunes',
    subtitle: '05 · TWILIGHT DESERT',
    imageUrl: '/demo/image-accordion/violet-dunes.webp',
    fallbackFrom: '#6d28d9',
    fallbackTo: '#2e1065',
  },
]

export type DissolveSide = 'left' | 'right' | 'center'

export interface ColumnDissolveState {
  readonly side: DissolveSide
  /** 0 = fully crisp solid image, 1 = fully dispersed into pixel particles. */
  readonly factor: number
}

export interface PixelParticlePose {
  readonly visible: boolean
  readonly dx: number
  readonly dy: number
  readonly size: number
  readonly alpha: number
}

/** Deterministic integer hash in [0, 1) for stable per-tile stagger & drift. */
export function tileHash(col: number, row: number, salt: number): number {
  let n =
    Math.imul(col + 31, 374761393) + Math.imul(row + 17, 668265263) + Math.imul(salt, 1442695041)
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}

/** Advances the seamless infinite right-to-left track offset cleanly. */
export function stepTrackOffset(
  offset: number,
  speedPxPerSec: number,
  dtSec: number,
  totalTrackWidth: number,
): number {
  if (totalTrackWidth <= 0) return 0
  const next = offset + speedPxPerSec * Math.max(0, dtSec)
  const wrapped = next % totalTrackWidth
  return wrapped < 0 ? wrapped + totalTrackWidth : wrapped
}

/**
 * Computes whether a column at `worldX` is assembling from pixels on the right,
 * solid in the middle, or disintegrating into pixels on the left.
 */
export function computeColumnDissolve(
  worldX: number,
  stageWidth: number,
  edgeZonePx: number,
): ColumnDissolveState {
  const zone = Math.max(24, edgeZonePx)
  if (worldX < zone) {
    const raw = (zone - worldX) / (zone * 1.12)
    return { side: 'left', factor: Math.max(0, Math.min(1, raw)) }
  }
  const rightStart = stageWidth - zone
  if (worldX > rightStart) {
    const raw = (worldX - rightStart) / (zone * 1.12)
    return { side: 'right', factor: Math.max(0, Math.min(1, raw)) }
  }
  return { side: 'center', factor: 0 }
}

/**
 * Computes a single square pixel block's offset, quantized size, and opacity
 * as it either materializes from the right edge or dissolves out the left edge.
 */
export function computePixelParticle(
  col: number,
  row: number,
  factor: number,
  side: DissolveSide,
  pixelSize: number,
): PixelParticlePose {
  if (side === 'center' || factor <= 0.001) {
    return { visible: true, dx: 0, dy: 0, size: pixelSize, alpha: 1 }
  }
  const h1 = tileHash(col, row, 1)
  const h2 = tileHash(col, row, 2)
  const h3 = tileHash(col, row, 3)

  // Per-pixel organic stagger so edges break & form organically instead of a straight line
  const stagger = h1 * 0.42
  const p = Math.max(0, Math.min(1, (factor - stagger * 0.52) / (1 - stagger * 0.52)))
  if (p <= 0.001) {
    return { visible: true, dx: 0, dy: 0, size: pixelSize, alpha: 1 }
  }
  if (p >= 0.98) {
    return { visible: false, dx: 0, dy: 0, size: 0, alpha: 0 }
  }

  const dir = side === 'left' ? -1 : 1
  const curve = p * p
  const spreadX = dir * curve * (pixelSize * 6.5 + h2 * 44)
  const curlY = Math.sin(col * 0.45 + row * 0.35 + h3 * 6.28) * p * 10
  const spreadY = (h3 - 0.5) * p ** 1.35 * 58 + curlY
  // Quantize tile size into crisp square pixel steps
  const size = Math.max(2, Math.round(pixelSize * (1 - p * 0.48)))
  const alpha = Math.max(0, Math.min(1, 1 - p ** 1.45))

  return { visible: alpha > 0.03, dx: spreadX, dy: spreadY, size, alpha }
}
