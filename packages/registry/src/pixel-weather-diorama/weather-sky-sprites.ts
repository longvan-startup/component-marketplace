/**
 * Painterly 16-bit sky elements: rim-lit dithered clouds, distant haze banks,
 * aurora borealis ribbons, and shaded pastel ringed planet.
 */
import { bayerThreshold, hash2d, type PixelSurface, type Rgb } from './weather-palettes'

export interface CloudPalette {
  readonly shadow: Rgb
  readonly mid: Rgb
  readonly warm: Rgb
  readonly rim: Rgb
}

interface CloudPuff {
  readonly dx: number
  readonly dy: number
  readonly rx: number
  readonly ry: number
}

const CLOUD_SHAPES: readonly (readonly CloudPuff[])[] = [
  [
    { dx: -14, dy: 2, rx: 11, ry: 4 },
    { dx: -5, dy: -2, rx: 12, ry: 6 },
    { dx: 7, dy: 0, rx: 13, ry: 5 },
    { dx: 18, dy: 3, rx: 9, ry: 3.5 },
  ],
  [
    { dx: -10, dy: 1, rx: 9, ry: 3.5 },
    { dx: 1, dy: -2, rx: 11, ry: 5 },
    { dx: 12, dy: 1, rx: 10, ry: 4 },
  ],
  [
    { dx: -18, dy: 2, rx: 12, ry: 4 },
    { dx: -6, dy: -3, rx: 14, ry: 6.5 },
    { dx: 9, dy: -1, rx: 14, ry: 5.5 },
    { dx: 22, dy: 2, rx: 10, ry: 3.5 },
  ],
]

/** Draws a sculpted 4-tone rim-lit pixel cloud (inspired by golden-hour pixel clouds). */
export function drawRimLitCloud(
  s: PixelSurface,
  cx: number,
  cy: number,
  shapeIndex: number,
  pal: CloudPalette,
  scale = 1,
): void {
  const puffs = CLOUD_SHAPES[shapeIndex % CLOUD_SHAPES.length] ?? []
  const minX = Math.floor(cx - 34 * scale)
  const maxX = Math.ceil(cx + 34 * scale)
  const minY = Math.floor(cy - 12 * scale)
  const maxY = Math.ceil(cy + 10 * scale)

  for (let py = minY; py <= maxY; py += 1) {
    for (let px = minX; px <= maxX; px += 1) {
      let best = 2
      let localBottom = -1
      for (const puff of puffs) {
        const nx = (px - (cx + puff.dx * scale)) / (puff.rx * scale)
        const ny = (py - (cy + puff.dy * scale)) / (puff.ry * scale)
        const d = nx * nx + ny * ny
        if (d < best) {
          best = d
          localBottom = ny
        }
      }
      if (best > 1) continue
      // Softly break outer edges with deterministic pixel grain
      if (best > 0.84 && hash2d(px, py) > 0.65) continue
      const shade = localBottom + (best - 0.5) * 0.35 + (bayerThreshold(px, py) - 0.5) * 0.28
      const col =
        shade > 0.52 ? pal.rim : shade > 0.14 ? pal.warm : shade > -0.28 ? pal.mid : pal.shadow
      s.set(px, py, col)
    }
  }
}

/** Draws a soft distant dithered cloud bank behind the main rim-lit clouds. */
export function drawHazeCloud(
  s: PixelSurface,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rgb: Rgb,
): void {
  for (let py = Math.floor(cy - ry); py <= Math.ceil(cy + ry); py += 1) {
    for (let px = Math.floor(cx - rx); px <= Math.ceil(cx + rx); px += 1) {
      const nx = (px - cx) / rx
      const ny = (py - cy) / ry
      const wave = Math.sin(px * 0.23) * 0.18
      const d = nx * nx + (ny + wave) * (ny + wave)
      if (d < 1) {
        const strength = (1 - d) * 0.55
        if (strength > bayerThreshold(px, py)) s.set(px, py, rgb)
      }
    }
  }
}

/** Draws a luminous multi-color shimmering Aurora Borealis ribbon across night skies. */
export function drawAuroraRibbon(s: PixelSurface, clockSec: number): void {
  const stops: readonly Rgb[] = [
    [168, 72, 178],
    [242, 132, 92],
    [248, 242, 134],
    [76, 226, 158],
    [58, 178, 214],
  ]
  for (let x = 0; x < s.width; x += 1) {
    const t = x / s.width
    const center =
      26 + Math.sin(t * 5.2 + clockSec * 0.7) * 9 + Math.cos(t * 2.6 - clockSec * 0.4) * 5
    const bandHalf = 9 + Math.sin(t * 4 + clockSec * 0.5) * 3
    for (let y = 4; y < 58; y += 1) {
      const dy = Math.abs(y - center)
      if (dy > bandHalf) continue
      const intensity = (1 - dy / bandHalf) * (0.7 + 0.3 * Math.sin(x * 0.19 - clockSec * 1.1))
      if (intensity * 0.92 <= bayerThreshold(x, y)) continue
      const colorPos = (y - (center - bandHalf)) / (bandHalf * 2)
      const idx = Math.min(
        stops.length - 1,
        Math.max(0, Math.floor(colorPos * stops.length + (bayerThreshold(x, y) - 0.5) * 0.6)),
      )
      const auroraRgb = stops[idx]
      if (auroraRgb) s.ditherTint(x, y, auroraRgb, intensity)
    }
  }
}

/** Draws a shaded pastel ringed pixel planet (inspired by cosmic pixel art). */
export function drawRingedPlanet(s: PixelSurface, cx: number, cy: number, radius: number): void {
  // Back half of ring
  for (let dy = -radius - 4; dy <= radius + 4; dy += 1) {
    for (let dx = -radius * 2; dx <= radius * 2; dx += 1) {
      const rx = dx * 0.86 + dy * 0.5
      const ry = -dx * 0.5 + dy * 0.86
      const ringD = (rx / (radius * 1.95)) ** 2 + (ry / (radius * 0.44)) ** 2
      if (ringD > 0.62 && ringD < 1.0 && ry < 0) {
        const ringCol: Rgb = ringD > 0.84 ? [252, 232, 186] : [222, 152, 198]
        s.set(cx + dx, cy + dy, ringCol)
      }
    }
  }
  // Planet body with banded pastel shading
  for (let dy = -radius; dy <= radius; dy += 1) {
    for (let dx = -radius; dx <= radius; dx += 1) {
      const d2 = dx * dx + dy * dy
      if (d2 > radius * radius) continue
      const light = -dx * 0.55 - dy * 0.72
      const band = Math.sin((dy + dx * 0.25) * 0.55) * 2.2
      const score = light + band + (bayerThreshold(cx + dx, cy + dy) - 0.5) * 3.2
      const col: Rgb =
        score > 4.2
          ? [214, 242, 255]
          : score > 1.2
            ? [248, 206, 196]
            : score > -2.4
              ? [186, 144, 196]
              : [88, 72, 134]
      s.set(cx + dx, cy + dy, col)
    }
  }
  // Front half of ring
  for (let dy = -radius - 4; dy <= radius + 4; dy += 1) {
    for (let dx = -radius * 2; dx <= radius * 2; dx += 1) {
      const rx = dx * 0.86 + dy * 0.5
      const ry = -dx * 0.5 + dy * 0.86
      const ringD = (rx / (radius * 1.95)) ** 2 + (ry / (radius * 0.44)) ** 2
      if (ringD > 0.62 && ringD < 1.0 && ry >= 0) {
        const ringCol: Rgb = ringD > 0.84 ? [255, 240, 200] : [232, 168, 204]
        s.set(cx + dx, cy + dy, ringCol)
      }
    }
  }
}
