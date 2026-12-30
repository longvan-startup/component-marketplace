/**
 * Curated 16-bit hue-shifted palettes, 4x4 Bayer ordered dithering, and a
 * fast Uint32Array pixel buffer for PixelWeatherDiorama.
 */

export type PixelWeatherKind = 'sunny' | 'rain' | 'night' | 'snow'
export type Rgb = readonly [number, number, number]

export interface PixelWeatherPreset {
  readonly kind: PixelWeatherKind
  readonly tempC: number
  readonly humidity: number
  readonly windKmh: number
  readonly accent: string
  readonly skyStops: readonly Rgb[]
}

/** 4x4 Bayer matrix normalized to [0..15] for authentic pixel-art dithering. */
const BAYER_4X4: readonly number[] = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

export const WEATHER_PRESETS: Record<PixelWeatherKind, PixelWeatherPreset> = {
  sunny: {
    kind: 'sunny',
    tempC: 24,
    humidity: 58,
    windKmh: 12,
    accent: '#eab308',
    // Golden-hour hue-shifted sunset ramp (slate-violet -> steel -> mist -> peach -> gold)
    skyStops: [
      [46, 51, 82],
      [74, 83, 115],
      [115, 134, 160],
      [182, 198, 212],
      [234, 210, 178],
      [246, 188, 128],
      [248, 224, 154],
    ],
  },
  rain: {
    kind: 'rain',
    tempC: 17,
    humidity: 88,
    windKmh: 22,
    accent: '#38bdf8',
    // Moody storm ramp (deep indigo -> slate teal -> cold mist)
    skyStops: [
      [17, 24, 42],
      [28, 41, 64],
      [43, 62, 86],
      [66, 91, 112],
      [92, 118, 132],
    ],
  },
  night: {
    kind: 'night',
    tempC: 15,
    humidity: 72,
    windKmh: 8,
    accent: '#a855f7',
    // Deep cosmic violet-indigo ramp for aurora & ringed planet
    skyStops: [
      [12, 8, 34],
      [22, 14, 54],
      [35, 22, 78],
      [50, 31, 98],
      [66, 42, 116],
    ],
  },
  snow: {
    kind: 'snow',
    tempC: -2,
    humidity: 79,
    windKmh: 14,
    accent: '#7dd3fc',
    // Winter twilight ramp (twilight indigo -> periwinkle -> lavender rose -> frost)
    skyStops: [
      [34, 41, 74],
      [58, 73, 114],
      [96, 114, 152],
      [152, 165, 194],
      [208, 218, 232],
    ],
  },
}

/** Deterministic integer hash in [0, 1) for pixel placement without allocations. */
export function hash2d(x: number, y: number): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263)
  n = Math.imul(n ^ (n >>> 13), 1274126177)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296
}

/** Returns Bayer threshold in (0, 1) for pixel coordinate (x, y). */
export function bayerThreshold(x: number, y: number): number {
  const idx = ((y & 3) << 2) | (x & 3)
  return ((BAYER_4X4[idx] ?? 0) + 0.5) / 16
}

const FALLBACK_RGB: Rgb = [0, 0, 0]

/** Picks between two adjacent palette stops using 4x4 ordered Bayer dithering. */
export function sampleDitheredRamp(stops: readonly Rgb[], t: number, x: number, y: number): Rgb {
  const clamped = Math.max(0, Math.min(0.9999, t))
  const scaled = clamped * (stops.length - 1)
  const i0 = Math.floor(scaled)
  const i1 = Math.min(stops.length - 1, i0 + 1)
  const frac = scaled - i0
  const fallback = stops[0] ?? FALLBACK_RGB
  return frac > bayerThreshold(x, y) ? (stops[i1] ?? fallback) : (stops[i0] ?? fallback)
}

/** Lightweight RGBA pixel surface backed by Uint8ClampedArray for 60fps canvas blits. */
export class PixelSurface {
  readonly width: number
  readonly height: number
  readonly data: Uint8ClampedArray

  constructor(width: number, height: number, data: Uint8ClampedArray) {
    this.width = width
    this.height = height
    this.data = data
  }

  set(x: number, y: number, rgb: Rgb): void {
    const ix = Math.floor(x)
    const iy = Math.floor(y)
    if (ix < 0 || ix >= this.width || iy < 0 || iy >= this.height) return
    const off = (iy * this.width + ix) * 4
    this.data[off] = rgb[0]
    this.data[off + 1] = rgb[1]
    this.data[off + 2] = rgb[2]
    this.data[off + 3] = 255
  }

  /** Blends a light color onto an existing pixel using Bayer dithering for crisp pixel glow. */
  ditherTint(x: number, y: number, rgb: Rgb, strength: number): void {
    const ix = Math.floor(x)
    const iy = Math.floor(y)
    if (ix < 0 || ix >= this.width || iy < 0 || iy >= this.height) return
    if (strength <= 0) return
    if (strength < 1 && strength <= bayerThreshold(ix, iy)) return
    const off = (iy * this.width + ix) * 4
    const alpha = Math.min(1, 0.45 + strength * 0.55)
    this.data[off] = Math.round((this.data[off] ?? 0) * (1 - alpha) + rgb[0] * alpha)
    this.data[off + 1] = Math.round((this.data[off + 1] ?? 0) * (1 - alpha) + rgb[1] * alpha)
    this.data[off + 2] = Math.round((this.data[off + 2] ?? 0) * (1 - alpha) + rgb[2] * alpha)
    this.data[off + 3] = 255
  }

  rect(x: number, y: number, w: number, h: number, rgb: Rgb): void {
    const x0 = Math.max(0, Math.floor(x))
    const y0 = Math.max(0, Math.floor(y))
    const x1 = Math.min(this.width, Math.floor(x + w))
    const y1 = Math.min(this.height, Math.floor(y + h))
    for (let py = y0; py < y1; py += 1) {
      for (let px = x0; px < x1; px += 1) {
        const off = (py * this.width + px) * 4
        this.data[off] = rgb[0]
        this.data[off + 1] = rgb[1]
        this.data[off + 2] = rgb[2]
        this.data[off + 3] = 255
      }
    }
  }
}
