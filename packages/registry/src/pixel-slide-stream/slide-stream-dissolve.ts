/**
 * Edge pixel-dissolve column renderer for PixelSlideStream.
 */
import { computePixelParticle, type PixelSlideCard, tileHash } from './slide-stream-math'
import type { StreamPalette } from './slide-stream-palette'

export interface DissolveColumnOpts {
  ctx: CanvasRenderingContext2D
  card: PixelSlideCard
  cardX: number
  cardY: number
  col: number
  cols: number
  photoRows: number
  totalRows: number
  cell: number
  width: number
  factor: number
  side: 'left' | 'right'
  pxData: Uint8ClampedArray | null
  pal: StreamPalette
}

export function drawDissolveColumn(opts: DissolveColumnOpts): void {
  const { ctx, card, cardX, cardY, col, cols, photoRows, totalRows, cell, width } = opts
  const { factor, side, pxData, pal } = opts
  for (let r = 0; r < totalRows; r += 1) {
    const pose = computePixelParticle(col, r, factor, side, cell)
    if (!pose.visible) continue
    const drawX = Math.round(cardX + col * cell + pose.dx)
    const drawY = Math.round(cardY + r * cell + pose.dy)
    if (drawX < -cell * 2 || drawX > width + cell * 2) continue

    if (r < photoRows) {
      if (pxData) {
        const off = (r * cols + col) * 4
        const red = pxData[off] ?? 120
        const grn = pxData[off + 1] ?? 120
        const blu = pxData[off + 2] ?? 120
        ctx.fillStyle = `rgba(${red},${grn},${blu},${pose.alpha.toFixed(2)})`
      } else {
        ctx.fillStyle = r < photoRows / 2 ? card.fallbackFrom : card.fallbackTo
        ctx.globalAlpha = pose.alpha
      }
    } else {
      const isInkRow = r === photoRows + 2 || r === photoRows + 3
      const useInk = isInkRow && col >= 1 && col < cols - 3 && tileHash(col, r, 7) > 0.62
      const rgb = useInk ? pal.inkRgb : pal.mountRgb
      ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${pose.alpha.toFixed(2)})`
    }
    ctx.fillRect(drawX, drawY, pose.size, pose.size)
    ctx.globalAlpha = 1
  }
}
