/**
 * Backdrop generation, palette color lookup, base64 grain decoding, and pixel
 * blending helpers for the Retina sand portraits.
 */

export const SAND_WIDTH = 1560
export const SAND_HEIGHT = 720

export type SandPalette = 'photo' | 'violet' | 'gold'

function clampByte(v: number): number {
  if (v < 0) return 0
  if (v > 255) return 255
  return Math.round(v)
}

export function decodeBase64Bytes(b64: string): Uint8Array {
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i += 1) {
    bytes[i] = bin.charCodeAt(i)
  }
  return bytes
}

export function blendPixel(
  buf: Uint8ClampedArray,
  offset: number,
  r: number,
  g: number,
  b: number,
  w: number,
) {
  const inv = 1 - w
  buf[offset] = (buf[offset] ?? 0) * inv + r * w
  buf[offset + 1] = (buf[offset + 1] ?? 0) * inv + g * w
  buf[offset + 2] = (buf[offset + 2] ?? 0) * inv + b * w
}

export function drawSandSplat(
  buf: Uint8ClampedArray,
  ix: number,
  iy: number,
  r: number,
  g: number,
  b: number,
  baseAlpha: number,
  luma = 0,
  isLight = false,
) {
  const a = isLight ? Math.min(1, baseAlpha * (1.28 - luma * 0.45)) : baseAlpha
  const spread = isLight ? Math.max(0.12, 1 - luma * 1.15) : 0
  const rowStride = SAND_WIDTH * 4
  const cOff = (iy * SAND_WIDTH + ix) * 4
  const wSide = a * 0.86
  const wDiag = a * 0.42

  blendPixel(buf, cOff, r, g, b, a)
  blendPixel(buf, cOff - 4, r, g, b, wSide)
  blendPixel(buf, cOff + 4, r, g, b, wSide)
  blendPixel(buf, cOff - rowStride, r, g, b, wSide)
  blendPixel(buf, cOff + rowStride, r, g, b, wSide)
  blendPixel(buf, cOff - rowStride - 4, r, g, b, wDiag)
  blendPixel(buf, cOff - rowStride + 4, r, g, b, wDiag)
  blendPixel(buf, cOff + rowStride - 4, r, g, b, wDiag)
  blendPixel(buf, cOff + rowStride + 4, r, g, b, wDiag)

  if (spread <= 0.05) return
  const wOuter = Math.min(1, a * 0.72 * spread)
  const wKnight = Math.min(1, a * 0.44 * spread)
  const row2 = rowStride * 2
  blendPixel(buf, cOff - 8, r, g, b, wOuter)
  blendPixel(buf, cOff + 8, r, g, b, wOuter)
  blendPixel(buf, cOff - row2, r, g, b, wOuter)
  blendPixel(buf, cOff + row2, r, g, b, wOuter)
  blendPixel(buf, cOff - rowStride - 8, r, g, b, wKnight)
  blendPixel(buf, cOff - rowStride + 8, r, g, b, wKnight)
  blendPixel(buf, cOff + rowStride - 8, r, g, b, wKnight)
  blendPixel(buf, cOff + rowStride + 8, r, g, b, wKnight)
  blendPixel(buf, cOff - row2 - 4, r, g, b, wKnight)
  blendPixel(buf, cOff - row2 + 4, r, g, b, wKnight)
  blendPixel(buf, cOff + row2 - 4, r, g, b, wKnight)
  blendPixel(buf, cOff + row2 + 4, r, g, b, wKnight)
}

export function buildBackdropBuffer(isLight: boolean): Uint8ClampedArray {
  const buf = new Uint8ClampedArray(SAND_WIDTH * SAND_HEIGHT * 4)
  for (let y = 0; y < SAND_HEIGHT; y += 1) {
    const ny = (y / SAND_HEIGHT - 0.45) * 1.5
    for (let x = 0; x < SAND_WIDTH; x += 1) {
      const nx = (x / SAND_WIDTH - 0.5) * 1.7
      const glow = Math.max(0, 1 - Math.hypot(nx, ny))
      const g2 = glow * glow
      const idx = (y * SAND_WIDTH + x) * 4
      if (isLight) {
        buf[idx] = Math.round(244 + g2 * 9)
        buf[idx + 1] = Math.round(242 + g2 * 9)
        buf[idx + 2] = Math.round(250 + g2 * 5)
      } else {
        buf[idx] = Math.round(13 + g2 * 14)
        buf[idx + 1] = Math.round(13 + g2 * 8)
        buf[idx + 2] = Math.round(20 + g2 * 26)
      }
      buf[idx + 3] = 255
    }
  }
  return buf
}

export function fillPaletteColors(
  count: number,
  palette: SandPalette,
  isLight: boolean,
  rArr: Uint8Array,
  gArr: Uint8Array,
  bArr: Uint8Array,
  lumaArr: Float32Array,
  drArr: Uint8Array,
  dgArr: Uint8Array,
  dbArr: Uint8Array,
) {
  for (let i = 0; i < count; i += 1) {
    const l = lumaArr[i] ?? 0
    const r0 = rArr[i] ?? 0
    const g0 = gArr[i] ?? 0
    const b0 = bArr[i] ?? 0
    if (palette === 'photo') {
      if (isLight) {
        // S-curve keeps eyes/hair/shadows deeply inked while cheekbones stay clearly visible on paper
        const avg = (r0 + g0 + b0) / 3
        const t = l < 0.3 ? l * 0.42 : 0.126 + ((l - 0.3) / 0.7) ** 0.78 * 0.874
        const ink = 14 + t * 172
        const chromaGain = 0.82
        drArr[i] = clampByte(ink + (r0 - avg) * chromaGain)
        dgArr[i] = clampByte(ink + (g0 - avg) * chromaGain)
        dbArr[i] = clampByte(ink + (b0 - avg) * chromaGain)
      } else {
        drArr[i] = r0
        dgArr[i] = g0
        dbArr[i] = b0
      }
    } else if (palette === 'violet') {
      const v = isLight ? l ** 1.45 : l ** 0.88
      drArr[i] = clampByte(isLight ? 16 + v * 144 : 34 + v * 214)
      dgArr[i] = clampByte(isLight ? 6 + v * 124 : 24 + v * 198)
      dbArr[i] = clampByte(isLight ? 44 + v * 168 : 64 + v * 191)
    } else {
      const v = isLight ? l ** 1.45 : l ** 0.88
      drArr[i] = clampByte(isLight ? 30 + v * 156 : 54 + v * 201)
      dgArr[i] = clampByte(isLight ? 14 + v * 126 : 34 + v * 176)
      dbArr[i] = clampByte(isLight ? 4 + v * 74 : 14 + v * 116)
    }
  }
}
