/** Decodes the packed portrait grains and computes their palette colours. */
export const SAND = { width: 1560, height: 720 } as const
export type SandPalette = 'photo' | 'violet' | 'gold'

export interface SandPayload {
  b1: string
  b2: string
}

/** x, y, r, g, b, alpha, luma */
export const GRAIN_STRIDE = 7
const BYTES_PER_GRAIN = 6
const SIZE = 664
const TOP = 28
const LEFTS = [74, 822] as const

export function decodeGrains(payload: SandPayload): number[] {
  const out: number[] = []
  const portraits = [payload.b1, payload.b2]
  portraits.forEach((packed, portrait) => {
    const bin = atob(packed)
    const at = (index: number) => bin.charCodeAt(index)
    const left = LEFTS[portrait] ?? 0
    for (let o = 0; o + BYTES_PER_GRAIN <= bin.length; o += BYTES_PER_GRAIN) {
      const bits = (at(o) << 16) | (at(o + 1) << 8) | at(o + 2)
      const r = at(o + 3)
      const g = at(o + 4)
      const b = at(o + 5)
      out.push(
        left + (((bits >>> 14) & 1023) / 1000) * SIZE,
        TOP + (((bits >>> 4) & 1023) / 1000) * SIZE,
        r,
        g,
        b,
        ((bits & 15) / 15) * 0.96,
        (0.299 * r + 0.587 * g + 0.114 * b) / 255,
      )
    }
  })
  return out
}

function byte(value: number): number {
  'worklet'
  return Math.max(0, Math.min(255, value)) / 255
}

/** RGBA in 0..1 for one grain. Same curves as the web fillPaletteColors. */
export function grainColor(
  palette: SandPalette,
  light: boolean,
  r: number,
  g: number,
  b: number,
  alpha: number,
  luma: number,
): [number, number, number, number] {
  'worklet'
  const a = light ? Math.min(1, alpha * (1.28 - luma * 0.45)) : alpha
  if (palette === 'photo') {
    if (!light) return [byte(r), byte(g), byte(b), a]
    const avg = (r + g + b) / 3
    const tone = luma < 0.3 ? luma * 0.42 : 0.126 + ((luma - 0.3) / 0.7) ** 0.78 * 0.874
    const ink = 14 + tone * 172
    return [
      byte(ink + (r - avg) * 0.82),
      byte(ink + (g - avg) * 0.82),
      byte(ink + (b - avg) * 0.82),
      a,
    ]
  }
  const v = light ? luma ** 1.45 : luma ** 0.88
  if (palette === 'violet') {
    return light
      ? [byte(16 + v * 144), byte(6 + v * 124), byte(44 + v * 168), a]
      : [byte(34 + v * 214), byte(24 + v * 198), byte(64 + v * 191), a]
  }
  return light
    ? [byte(30 + v * 156), byte(14 + v * 126), byte(4 + v * 74), a]
    : [byte(54 + v * 201), byte(34 + v * 176), byte(14 + v * 116), a]
}

/** Which splat width a grain uses: dark grains bleed wider on light paper. */
export const SPLAT_LEVELS = 4
export function splatLevel(light: boolean, luma: number): number {
  'worklet'
  if (!light) return 0
  return Math.round(Math.max(0.12, 1 - luma * 1.15) * (SPLAT_LEVELS - 1))
}

export const SPLAT_SIZE = 7

/** Premultiplied white RGBA strip with one 7x7 splat per level. */
export function splatPixels(): Uint8Array {
  const width = SPLAT_SIZE * SPLAT_LEVELS
  const pixels = new Uint8Array(width * SPLAT_SIZE * 4)
  for (let level = 0; level < SPLAT_LEVELS; level += 1) {
    const spread = level / (SPLAT_LEVELS - 1)
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        const ax = Math.abs(dx)
        const ay = Math.abs(dy)
        const far = Math.max(ax, ay)
        const near = ax + ay
        let weight = 0
        if (far === 0) weight = 1
        else if (far === 1) weight = near === 1 ? 0.86 : 0.42
        else if (near === 2) weight = 0.72 * spread
        else if (near === 3) weight = 0.44 * spread
        const at = ((dy + 3) * width + level * SPLAT_SIZE + dx + 3) * 4
        pixels.fill(Math.round(weight * 255), at, at + 4)
      }
    }
  }
  return pixels
}

/** Paper gradient: base + (1 - distance)^2 * glow, sampled at five distances */
export const PAPER = {
  dark: ['#1B152E', '#151222', '#110F1B', '#0E0E16', '#0D0D14'],
  light: ['#FDFBFF', '#F9F7FD', '#F6F4FB', '#F5F3FA', '#F4F2FA'],
}
export const PAPER_STOPS = [0, 0.25, 0.5, 0.75, 1]
