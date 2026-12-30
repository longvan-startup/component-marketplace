/** Pure canvas cover-crop, quantized pixel blitting, and loupe frame drawing. */

export interface CropRect {
  sx: number
  sy: number
  sw: number
  sh: number
}

export function getCoverCrop(img: HTMLImageElement, canvasW: number, canvasH: number): CropRect {
  const imgAspect = img.naturalWidth / img.naturalHeight
  const canAspect = canvasW / canvasH
  if (imgAspect > canAspect) {
    const sw = img.naturalHeight * canAspect
    return { sx: (img.naturalWidth - sw) * 0.5, sy: 0, sw, sh: img.naturalHeight }
  }
  const sh = img.naturalWidth / canAspect
  return { sx: 0, sy: (img.naturalHeight - sh) * 0.5, sw: img.naturalWidth, sh }
}

export function drawQuantizedRegion(
  ctx: CanvasRenderingContext2D,
  off: HTMLCanvasElement,
  img: HTMLImageElement,
  crop: CropRect,
  cssW: number,
  cssH: number,
  canvasW: number,
  canvasH: number,
  blockPx: number,
) {
  const tinyW = Math.max(4, Math.floor(cssW / blockPx))
  const tinyH = Math.max(4, Math.floor(cssH / blockPx))
  if (off.width !== tinyW || off.height !== tinyH) {
    off.width = tinyW
    off.height = tinyH
  }
  const octx = off.getContext('2d')
  if (!octx) return
  octx.imageSmoothingEnabled = true
  octx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, tinyW, tinyH)
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(off, 0, 0, tinyW, tinyH, 0, 0, canvasW, canvasH)
}

export function drawLoupeFrame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  half: number,
  dpr: number,
) {
  const tick = Math.max(6, 7 * dpr)
  const lw = Math.max(1, dpr)
  const size = half * 2
  const r = x + size
  const b = y + size
  ctx.strokeStyle = 'rgba(250, 248, 244, 0.72)'
  ctx.lineWidth = lw
  ctx.strokeRect(x, y, size, size)
  ctx.strokeStyle = 'rgba(24, 24, 27, 0.35)'
  ctx.strokeRect(x - lw, y - lw, size + lw * 2, size + lw * 2)
  ctx.strokeStyle = 'rgba(250, 248, 244, 0.96)'
  ctx.lineWidth = lw * 1.5
  ctx.beginPath()
  ctx.moveTo(x, y + tick)
  ctx.lineTo(x, y)
  ctx.lineTo(x + tick, y)
  ctx.moveTo(r - tick, y)
  ctx.lineTo(r, y)
  ctx.lineTo(r, y + tick)
  ctx.moveTo(x, b - tick)
  ctx.lineTo(x, b)
  ctx.lineTo(x + tick, b)
  ctx.moveTo(r - tick, b)
  ctx.lineTo(r, b)
  ctx.lineTo(r, b - tick)
  ctx.stroke()
}
