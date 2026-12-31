/**
 * Shared terrain/sky painters plus sunny and rain 160x90 Bayer-dithered scenes.
 */
import {
  bayerThreshold,
  hash2d,
  type PixelSurface,
  type PixelWeatherKind,
  type Rgb,
  sampleDitheredRamp,
  WEATHER_PRESETS,
} from './weather-palettes'
import {
  type CloudPalette,
  drawHazeCloud,
  drawLanternCabin,
  drawPixelPine,
  drawRimLitCloud,
  drawSunflowerMeadow,
} from './weather-sprites'

export const CLOUD_PALETTES: Record<PixelWeatherKind, CloudPalette> = {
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

export function paintSkyGradient(s: PixelSurface, kind: PixelWeatherKind, horizonY: number): void {
  const stops = WEATHER_PRESETS[kind].skyStops
  for (let y = 0; y < horizonY; y += 1) {
    const t = y / Math.max(1, horizonY - 1)
    for (let x = 0; x < s.width; x += 1) {
      s.set(x, y, sampleDitheredRamp(stops, t, x, y))
    }
  }
}

export function paintAlpineRidge(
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

export function paintSunnyScene(s: PixelSurface, clockSec: number): void {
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

export function paintRainScene(s: PixelSurface, clockSec: number): void {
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
