/**
 * 160x90 16-bit pixel-art weather diorama renderer with 4x4 Bayer dithering,
 * sculpted rim-lit clouds, aurora skies, ringed planet, lantern reflections,
 * and live animated weather particles.
 */
import {
  bayerThreshold,
  hash2d,
  PixelSurface,
  type PixelWeatherKind,
  type Rgb,
  sampleDitheredRamp,
  WEATHER_PRESETS,
} from './weather-palettes'
import {
  type CloudPalette,
  drawAuroraRibbon,
  drawHazeCloud,
  drawLanternCabin,
  drawPixelPine,
  drawRimLitCloud,
  drawRingedPlanet,
  drawSunflowerMeadow,
} from './weather-sprites'

export { type PixelWeatherKind, WEATHER_PRESETS } from './weather-palettes'

export const DIORAMA_WIDTH = 160
export const DIORAMA_HEIGHT = 90

const CLOUD_PALETTES: Record<PixelWeatherKind, CloudPalette> = {
  sunny: {
    shadow: [75, 52, 83],
    mid: [131, 76, 93],
    warm: [201, 123, 82],
    rim: [250, 224, 144],
  },
  rain: {
    shadow: [26, 35, 52],
    mid: [45, 62, 84],
    warm: [76, 102, 124],
    rim: [128, 158, 178],
  },
  night: {
    shadow: [28, 22, 66],
    mid: [54, 42, 108],
    warm: [92, 74, 154],
    rim: [164, 198, 232],
  },
  snow: {
    shadow: [72, 84, 118],
    mid: [118, 134, 168],
    warm: [176, 190, 216],
    rim: [238, 245, 255],
  },
}

function paintSkyGradient(s: PixelSurface, kind: PixelWeatherKind, horizonY: number): void {
  const stops = WEATHER_PRESETS[kind].skyStops
  for (let y = 0; y < horizonY; y += 1) {
    const t = y / Math.max(1, horizonY - 1)
    for (let x = 0; x < s.width; x += 1) {
      s.set(x, y, sampleDitheredRamp(stops, t, x, y))
    }
  }
}

function paintAlpineRidge(
  s: PixelSurface,
  baseY: number,
  amp: number,
  freq: number,
  phase: number,
  lit: Rgb,
  shade: Rgb,
  snowLine?: number,
): void {
  for (let x = 0; x < s.width; x += 1) {
    const h = Math.round(
      Math.abs(Math.sin(x * freq + phase)) * amp + Math.sin(x * freq * 2.3 + phase) * (amp * 0.28),
    )
    const peakY = baseY - h
    const slope = Math.cos(x * freq + phase)
    const ridgeSnow =
      snowLine !== undefined ? Math.max(0, Math.round(snowLine * Math.max(0, h / amp - 0.18))) : 0
    for (let y = peakY; y < s.height; y += 1) {
      const litSide = slope + (bayerThreshold(x, y) - 0.5) * 0.25 >= 0
      const inSnow = ridgeSnow > 0 && y < peakY + ridgeSnow + ((x + y) & 1)
      const col: Rgb = inSnow
        ? litSide
          ? [232, 242, 252]
          : [164, 184, 212]
        : litSide
          ? lit
          : shade
      s.set(x, y, col)
    }
  }
}

function paintSunnyScene(s: PixelSurface, clockSec: number): void {
  const horizonY = 58
  paintSkyGradient(s, 'sunny', horizonY)

  // Soft distant atmospheric haze clouds (depth layer)
  const driftFar = clockSec * 1.4
  drawHazeCloud(s, ((28 + driftFar) % 210) - 25, 36, 26, 7, [98, 114, 146])
  drawHazeCloud(s, ((112 + driftFar) % 210) - 25, 40, 32, 8, [132, 148, 174])

  // Golden sunlit horizon flare
  for (let dy = -12; dy <= 4; dy += 1) {
    for (let dx = -38; dx <= 38; dx += 1) {
      const d = Math.hypot(dx * 0.45, dy)
      if (d < 14) s.ditherTint(78 + dx, horizonY - 3 + dy, [255, 244, 198], (1 - d / 14) * 0.65)
    }
  }

  // Sculpted 4-tone golden rim-lit clouds drifting smoothly across sky
  const drift = clockSec * 2.6
  drawRimLitCloud(s, ((26 + drift) % 220) - 30, 15, 0, CLOUD_PALETTES.sunny, 1.0)
  drawRimLitCloud(s, ((102 + drift * 0.85) % 220) - 30, 22, 2, CLOUD_PALETTES.sunny, 0.9)
  drawRimLitCloud(s, ((168 + drift * 1.1) % 220) - 30, 36, 1, CLOUD_PALETTES.sunny, 0.8)

  // Distant silhouetted tree-line ridge at horizon
  for (let x = 0; x < s.width; x += 1) {
    const bump = Math.round(Math.sin(x * 0.22) * 1.6 + hash2d(x, 3) * 2.6)
    s.rect(x, horizonY - bump, 1, bump + 2, [64, 42, 66])
  }

  // Foreground golden sunflower meadow swaying in warm breeze
  drawSunflowerMeadow(s, horizonY, clockSec)
}

function paintNightScene(s: PixelSurface, clockSec: number): void {
  paintSkyGradient(s, 'night', s.height)

  // Multi-tone twinkling pixel starfield
  const starColors: readonly Rgb[] = [
    [255, 255, 255],
    [214, 196, 255],
    [176, 236, 255],
    [255, 206, 234],
  ]
  for (let i = 0; i < 46; i += 1) {
    const sx = Math.floor(hash2d(i, 11) * (s.width - 4)) + 2
    const sy = Math.floor(hash2d(i, 29) * 52) + 2
    const phase = (clockSec * 2.2 + i * 0.7) % 3
    if (phase < 2.2) {
      const col: Rgb = starColors[i % starColors.length] ?? [255, 255, 255]
      s.set(sx, sy, col)
      if (i % 7 === 0 && phase > 0.7 && phase < 1.5) {
        s.ditherTint(sx - 1, sy, col, 0.65)
        s.ditherTint(sx + 1, sy, col, 0.65)
        s.ditherTint(sx, sy - 1, col, 0.65)
        s.ditherTint(sx, sy + 1, col, 0.65)
      }
    }
  }

  // Shimmering Aurora Borealis + shaded pastel ringed planet
  drawAuroraRibbon(s, clockSec)
  drawRingedPlanet(s, 112, 23, 11)

  // Faceted snow-dusted cosmic alpine peaks
  paintAlpineRidge(s, 68, 16, 0.048, 0.6, [54, 42, 98], [28, 22, 58], 4)
  paintAlpineRidge(s, 77, 10, 0.072, 2.1, [34, 28, 70], [18, 16, 42])

  // Foreground dark meadow + pine forest + glowing lantern cabin
  s.rect(0, 74, s.width, 16, [18, 16, 40])
  for (const px of [12, 22, 34, 82, 96, 114, 132, 146]) {
    drawPixelPine(s, px, 78 + (px % 5), 11 + (px % 5), [16, 22, 46], [36, 48, 86])
  }
  drawLanternCabin(s, 48, 66, { snowRoof: false, lanternGlow: true, clockSec })

  // Floating golden fireflies near pines
  for (let f = 0; f < 6; f += 1) {
    const fx = 28 + f * 22 + Math.round(Math.sin(clockSec * 1.4 + f) * 4)
    const fy = 74 + Math.round(Math.cos(clockSec * 1.8 + f * 2) * 4)
    if (Math.sin(clockSec * 4 + f * 1.7) > -0.2) s.set(fx, fy, [255, 238, 148])
  }
}

function paintRainScene(s: PixelSurface, clockSec: number): void {
  const waterY = 72
  paintSkyGradient(s, 'rain', waterY)

  // Occasional subtle sheet-lightning glow behind storm clouds
  const flashPhase = clockSec % 5.5
  const lightning = flashPhase > 4.95 && flashPhase < 5.12 ? 0.55 : 0
  if (lightning > 0) {
    for (let y = 0; y < 38; y += 1) {
      for (let x = 70; x < 148; x += 1) {
        s.ditherTint(x, y, [196, 228, 255], lightning * (1 - y / 40))
      }
    }
  }

  // Heavy rim-lit storm clouds
  const drift = clockSec * 4.2
  drawRimLitCloud(s, ((20 + drift) % 220) - 30, 14, 2, CLOUD_PALETTES.rain, 1.05)
  drawRimLitCloud(s, ((95 + drift * 0.9) % 220) - 30, 19, 0, CLOUD_PALETTES.rain, 1.0)
  drawRimLitCloud(s, ((155 + drift * 1.15) % 220) - 30, 13, 1, CLOUD_PALETTES.rain, 0.95)

  // Misty storm ridges + lakeside shore with lantern cabin
  paintAlpineRidge(s, 62, 13, 0.045, 1.2, [38, 56, 74], [24, 38, 54])
  paintAlpineRidge(s, 72, 7, 0.065, 3.0, [24, 42, 54], [16, 28, 38])
  for (const px of [14, 24, 62, 126, 140]) {
    drawPixelPine(s, px, 72, 10 + (px % 4), [14, 26, 36], [26, 46, 58])
  }
  drawLanternCabin(s, 32, 58, { snowRoof: false, lanternGlow: true, clockSec })

  // Rippling wet pixel lake with shimmering amber cabin reflection
  for (let y = waterY; y < s.height; y += 1) {
    const t = (y - waterY) / (s.height - waterY)
    for (let x = 0; x < s.width; x += 1) {
      const ripple = Math.sin(y * 1.3 + clockSec * 4 + x * 0.25) > 0.65
      const base: Rgb = ripple
        ? [52, 78, 98]
        : t > bayerThreshold(x, y)
          ? [16, 26, 40]
          : [26, 42, 60]
      s.set(x, y, base)
    }
    // Broken golden reflection beneath cabin window & lantern
    const wobble = Math.round(Math.sin(clockSec * 5 + y * 0.9) * 2)
    if ((y & 1) === 0) {
      s.rect(32 + wobble, y, 4, 1, [238, 174, 72])
      s.rect(42 + wobble, y, 6, 1, [252, 214, 114])
    }
  }

  // Diagonal multi-depth pixel rain + tiny splash ripples on lake
  for (let i = 0; i < 64; i += 1) {
    const fast = i % 2 === 0
    const rx = Math.floor((hash2d(i, 5) * s.width + clockSec * (fast ? 34 : 20)) % s.width)
    const ry = Math.floor((hash2d(i, 9) * s.height + clockSec * (fast ? 88 : 56)) % s.height)
    const col: Rgb = fast ? [168, 224, 250] : [94, 134, 162]
    for (let k = 0; k < (fast ? 4 : 2); k += 1) s.set(rx - k, ry + k, col)
  }
  for (let r = 0; r < 6; r += 1) {
    const rx = 20 + ((r * 27 + Math.floor(clockSec * 3)) % 124)
    const ry = waterY + 3 + ((r * 5) % 12)
    const w = 1 + (Math.floor(clockSec * 6 + r) % 3)
    s.rect(rx - w, ry, w * 2 + 1, 1, [148, 198, 224])
  }
}

function paintSnowScene(s: PixelSurface, clockSec: number): void {
  paintSkyGradient(s, 'snow', 68)

  // Soft pale winter moon with dithered frosty halo
  const mx = 122
  const my = 20
  for (let dy = -12; dy <= 12; dy += 1) {
    for (let dx = -12; dx <= 12; dx += 1) {
      const d = Math.hypot(dx, dy)
      if (d <= 5.5) s.set(mx + dx, my + dy, [246, 250, 255])
      else if (d < 12) s.ditherTint(mx + dx, my + dy, [212, 226, 248], (1 - d / 12) * 0.45)
    }
  }

  // Soft frosty winter clouds
  const drift = clockSec * 1.8
  drawRimLitCloud(s, ((34 + drift) % 220) - 30, 18, 0, CLOUD_PALETTES.snow, 0.95)
  drawRimLitCloud(s, ((124 + drift * 0.8) % 220) - 30, 25, 1, CLOUD_PALETTES.snow, 0.85)

  // Snow-draped alpine ridges + snow-capped pine forest
  paintAlpineRidge(s, 66, 15, 0.044, 0.4, [132, 152, 184], [84, 102, 138], 7)
  paintAlpineRidge(s, 75, 8, 0.068, 2.2, [214, 228, 242], [174, 194, 218])
  s.rect(0, 74, s.width, 16, [226, 236, 248])
  for (let y = 76; y < s.height; y += 1) {
    for (let x = 0; x < s.width; x += 1) {
      if ((y - 74) / 16 > bayerThreshold(x, y)) s.set(x, y, [194, 210, 230])
    }
  }
  for (const px of [16, 28, 86, 102, 118, 134, 148]) {
    drawPixelPine(s, px, 77 + (px % 5), 11 + (px % 5), [38, 62, 82], [66, 98, 118], [242, 248, 255])
  }
  drawLanternCabin(s, 44, 64, { snowRoof: true, lanternGlow: true, clockSec })

  // Layered gently swaying pixel snowflakes
  for (let i = 0; i < 62; i += 1) {
    const near = i % 3 === 0
    const sway = Math.sin(clockSec * (near ? 1.8 : 1.1) + i) * (near ? 4 : 2)
    const sx = Math.floor((hash2d(i, 3) * s.width + sway + clockSec * 4 + s.width) % s.width)
    const sy = Math.floor((hash2d(i, 7) * s.height + clockSec * (near ? 18 : 10)) % s.height)
    s.set(sx, sy, near ? [255, 255, 255] : [206, 224, 244])
    if (near && i % 6 === 0) s.set(sx + 1, sy, [232, 244, 255])
  }
}

/** Paints a crisp 160x90 16-bit pixel-art weather frame onto the target canvas context. */
export function paintPixelWeatherFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  kind: PixelWeatherKind,
  clockSec: number,
): void {
  const imageData = ctx.createImageData(w, h)
  const surface = new PixelSurface(w, h, imageData.data)
  if (kind === 'sunny') paintSunnyScene(surface, clockSec)
  else if (kind === 'night') paintNightScene(surface, clockSec)
  else if (kind === 'rain') paintRainScene(surface, clockSec)
  else paintSnowScene(surface, clockSec)
  ctx.putImageData(imageData, 0, 0)
}
