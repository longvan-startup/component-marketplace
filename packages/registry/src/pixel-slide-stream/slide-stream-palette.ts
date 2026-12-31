/**
 * Theme palettes, responsive card geometry, cover-image sampling,
 * and text truncation helpers for PixelSlideStream.
 */

export interface CachedCardMedia {
  img: HTMLImageElement | null
  loaded: boolean
  cols: number
  rows: number
  pixelSize: number
  pixels: Uint8ClampedArray | null
}

export interface StreamPalette {
  stageBg: string
  cardBg: string
  cardBorder: string
  cardShadow: string
  divider: string
  title: string
  subtitle: string
  mountRgb: readonly [number, number, number]
  inkRgb: readonly [number, number, number]
}

export const LIGHT_PALETTE: StreamPalette = {
  stageBg: '#eeeae2',
  cardBg: '#faf8f4',
  cardBorder: '#d6cfc2',
  cardShadow: 'rgba(24, 24, 27, 0.09)',
  divider: '#e2dcd1',
  title: '#18181b',
  subtitle: '#645f57',
  mountRgb: [250, 248, 244],
  inkRgb: [100, 95, 87],
}

export const DARK_PALETTE: StreamPalette = {
  stageBg: '#101215',
  cardBg: '#1b1d22',
  cardBorder: '#30333b',
  cardShadow: 'rgba(0, 0, 0, 0.42)',
  divider: '#2c2f36',
  title: '#f5f2ec',
  subtitle: '#a8a299',
  mountRgb: [27, 29, 34],
  inkRgb: [168, 162, 153],
}

export interface StreamLayout {
  cardW: number
  cardH: number
  photoH: number
  captionH: number
  cardY: number
  gap: number
  pitch: number
  totalTrack: number
  edgeZone: number
}

export function computeStreamLayout(
  width: number,
  height: number,
  cardCount: number,
  edgeRatio: number,
): StreamLayout {
  const isCompact = width < 520
  const rawW = isCompact
    ? Math.min(208, Math.max(176, width * 0.56))
    : Math.min(248, Math.max(186, width * 0.3))
  const cardW = Math.round(rawW)
  const captionH = isCompact ? 48 : 54
  const padY = isCompact ? 18 : 22
  const cardH = Math.round(height - padY * 2)
  const photoH = Math.max(96, cardH - captionH)
  const cardY = Math.round((height - cardH) / 2)
  const gap = Math.round(Math.max(18, cardW * 0.12))
  const pitch = cardW + gap
  return {
    cardW,
    cardH,
    photoH,
    captionH,
    cardY,
    gap,
    pitch,
    totalTrack: Math.max(1, cardCount) * pitch,
    edgeZone: width * edgeRatio,
  }
}

export function getCoverCrop(img: HTMLImageElement, targetW: number, targetH: number) {
  const imgRatio = img.naturalWidth / Math.max(1, img.naturalHeight)
  const targetRatio = targetW / Math.max(1, targetH)
  let sx = 0
  let sy = 0
  let sw = img.naturalWidth
  let sh = img.naturalHeight
  if (imgRatio > targetRatio) {
    sw = img.naturalHeight * targetRatio
    sx = (img.naturalWidth - sw) / 2
  } else {
    sh = img.naturalWidth / targetRatio
    sy = (img.naturalHeight - sh) / 2
  }
  return { sx, sy, sw, sh }
}

export function sampleCoverImage(
  img: HTMLImageElement,
  cols: number,
  rows: number,
  cardW: number,
  photoH: number,
): Uint8ClampedArray | null {
  if (typeof document === 'undefined' || cols <= 0 || rows <= 0) return null
  const off = document.createElement('canvas')
  off.width = cols
  off.height = rows
  const octx = off.getContext('2d')
  if (!octx) return null
  const { sx, sy, sw, sh } = getCoverCrop(img, cardW, photoH)
  octx.drawImage(img, sx, sy, sw, sh, 0, 0, cols, rows)
  try {
    return octx.getImageData(0, 0, cols, rows).data
  } catch {
    return null
  }
}

export function fitCardText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text
  const ellipsis = '…'
  let end = text.length
  while (
    end > 1 &&
    ctx.measureText(`${text.slice(0, end).trimEnd()}${ellipsis}`).width > maxWidth
  ) {
    end -= 1
  }
  return `${text.slice(0, end).trimEnd()}${ellipsis}`
}
