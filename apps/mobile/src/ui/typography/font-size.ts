/**
 * Android rounds every text size up to a whole pixel, so 13px text on a 2.625x
 * screen grows by 2.6% and wraps earlier than on the web. This gives the size
 * that ends on the nearest pixel instead.
 *
 * @param size size in the design, in points
 * @param scale screen density times the reader's font scale
 */
export function nearestPixelSize(size: number, scale: number): number {
  const pixels = Math.max(1, Math.round(size * scale))
  /* a hair below, so rounding up lands on this pixel */
  return (pixels - 0.01) / scale
}

/* an average Inter letter is a little over half its size wide */
const LETTER_WIDTH = 0.55

/**
 * Tracking that keeps a line as wide as in the design after its size moved to a
 * whole pixel.
 */
export function roundingTracking(size: number, actual: number): number {
  return (size - actual) * LETTER_WIDTH
}
