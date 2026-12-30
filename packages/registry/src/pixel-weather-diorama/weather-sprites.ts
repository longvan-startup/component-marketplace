/**
 * Painterly 16-bit pixel-art scene elements: rim-lit dithered clouds, aurora
 * ribbons, ringed pastel planet, alpine ridges, pine trees, glowing lantern
 * cabin, and golden sunflower meadow.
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

/** Draws a shaded pixel conifer pine tree sprite with optional snow caps. */
export function drawPixelPine(
  s: PixelSurface,
  cx: number,
  baseY: number,
  height: number,
  dark: Rgb,
  light: Rgb,
  snowCap?: Rgb,
): void {
  s.rect(cx - 1, baseY - 2, 2, 3, [58, 38, 34])
  for (let row = 0; row < height; row += 1) {
    const py = baseY - 2 - row
    const tier = (height - row) % 4
    const halfW = Math.max(
      0,
      Math.floor(((height - row) / height) * (height * 0.48)) + (tier === 0 ? 1 : 0),
    )
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const isLit = dx < 0 || (dx === 0 && (py & 1) === 0)
      if (snowCap && tier === 3 && row > 2) {
        s.set(cx + dx, py, snowCap)
      } else {
        s.set(cx + dx, py, isLit ? light : dark)
      }
    }
  }
}

/** Draws a detailed alpine pixel cabin with glowing windows, hanging lantern & chimney smoke. */
export function drawLanternCabin(
  s: PixelSurface,
  x: number,
  y: number,
  opts: { snowRoof: boolean; lanternGlow: boolean; clockSec: number },
): void {
  // Warm radial lantern + window glow first onto surroundings
  if (opts.lanternGlow) {
    const gx = x + 11
    const gy = y + 9
    for (let dy = -12; dy <= 12; dy += 1) {
      for (let dx = -16; dx <= 16; dx += 1) {
        const dist = Math.hypot(dx, dy)
        if (dist < 13) {
          const strength = (1 - dist / 13) * 0.45
          s.ditherTint(gx + dx, gy + dy, [252, 196, 86], strength)
        }
      }
    }
  }
  // Chimney + animated rising pixel smoke puffs
  s.rect(x + 14, y - 4, 3, 6, [64, 58, 72])
  for (let p = 0; p < 5; p += 1) {
    const age = (opts.clockSec * 1.4 + p * 0.55) % 2.8
    const sx = x + 15 + Math.round(Math.sin(age * 2.4 + p) * 2.2 + age * 1.4)
    const sy = y - 5 - Math.round(age * 5.2)
    const smokeCol: Rgb = age < 1.2 ? [208, 214, 228] : [142, 152, 174]
    if (age < 2.4) s.ditherTint(sx, sy, smokeCol, 1 - age / 2.6)
    if (age < 1.8) s.ditherTint(sx + 1, sy, smokeCol, 0.7)
  }
  // Cabin timber walls (shaded left/right)
  s.rect(x + 2, y + 5, 16, 10, [74, 52, 54])
  s.rect(x + 2, y + 5, 5, 10, [56, 38, 44])
  // Horizontal log planks
  for (let ly = y + 7; ly < y + 15; ly += 2) {
    s.rect(x + 2, ly, 16, 1, [44, 30, 36])
  }
  // Pitched shingle roof
  const roofMain: Rgb = opts.snowRoof ? [238, 246, 255] : [146, 54, 58]
  const roofShade: Rgb = opts.snowRoof ? [174, 196, 220] : [96, 34, 44]
  for (let r = 0; r < 6; r += 1) {
    s.rect(x - 1 + r, y + 5 - r, 22 - r * 2, 1, r < 2 ? roofShade : roofMain)
  }
  // Door + glowing mullioned window
  s.rect(x + 5, y + 9, 4, 6, [48, 30, 32])
  const winGlow: Rgb = opts.lanternGlow ? [255, 226, 128] : [188, 224, 244]
  const winCore: Rgb = opts.lanternGlow ? [255, 248, 210] : [224, 244, 255]
  s.rect(x + 11, y + 8, 5, 4, winGlow)
  s.rect(x + 12, y + 9, 3, 2, winCore)
  s.rect(x + 13, y + 8, 1, 4, [74, 52, 54])
  // Hanging porch lantern on eave
  s.set(x + 1, y + 6, [42, 34, 46])
  s.set(x + 1, y + 7, opts.lanternGlow ? [255, 242, 178] : [168, 148, 122])
  s.set(x + 1, y + 8, opts.lanternGlow ? [245, 158, 11] : [118, 96, 82])
}

/** Draws a lush golden sunflower meadow field (inspired by classic golden-hour pixel landscapes). */
export function drawSunflowerMeadow(s: PixelSurface, horizonY: number, clockSec: number): void {
  // Deep foliage gradient with dithered grass tufts
  for (let y = horizonY; y < s.height; y += 1) {
    const depth = (y - horizonY) / (s.height - horizonY)
    for (let x = 0; x < s.width; x += 1) {
      const h = hash2d(x, y)
      const col: Rgb =
        h > 0.72 ? [68, 96, 102] : depth > 0.55 && h > 0.35 ? [46, 68, 82] : [32, 48, 64]
      s.set(x, y, col)
    }
  }
  // Perspective rows of pixel sunflowers (tiny at horizon, detailed blooms in foreground)
  const rows = [
    { y: horizonY + 2, step: 7, r: 1 },
    { y: horizonY + 6, step: 10, r: 2 },
    { y: horizonY + 12, step: 13, r: 2 },
    { y: horizonY + 19, step: 16, r: 3 },
    { y: horizonY + 27, step: 21, r: 4 },
  ]
  for (let ri = 0; ri < rows.length; ri += 1) {
    const row = rows[ri]
    if (!row) continue
    for (let bx = 4 + ri * 3; bx < s.width - 3; bx += row.step) {
      const jitterX = Math.round((hash2d(bx, ri) - 0.5) * 5)
      const jitterY = Math.round((hash2d(ri, bx) - 0.5) * 3)
      const sway = Math.round(Math.sin(clockSec * 1.6 + bx * 0.14 + ri) * (ri >= 3 ? 1 : 0.4))
      const fx = bx + jitterX + sway
      const fy = row.y + jitterY
      // Leaves & stem
      if (row.r >= 2) {
        s.rect(fx, fy + row.r, 1, row.r + 3, [58, 88, 92])
        s.rect(fx - 2, fy + row.r + 1, 2, 1, [82, 118, 116])
        s.rect(fx + 1, fy + row.r + 2, 2, 1, [72, 106, 108])
      }
      // Petals (bright golden top, warm ochre bottom)
      for (let dy = -row.r; dy <= row.r; dy += 1) {
        for (let dx = -row.r; dx <= row.r; dx += 1) {
          const d = dx * dx + dy * dy
          if (d > row.r * row.r + 1) continue
          const centerR = Math.max(0.6, row.r * 0.45)
          if (d <= centerR * centerR) {
            s.set(fx + dx, fy + dy, dy < 0 ? [84, 48, 44] : [52, 26, 36])
          } else {
            const bright = dy < 0 || dx < 0
            s.set(fx + dx, fy + dy, bright ? [246, 206, 94] : [206, 148, 52])
          }
        }
      }
    }
  }
}
