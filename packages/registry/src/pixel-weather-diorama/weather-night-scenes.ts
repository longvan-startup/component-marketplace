/**
 * Night aurora and winter snow 160x90 Bayer-dithered pixel-art diorama scenes.
 */
import { CLOUD_PALETTES, paintAlpineRidge, paintSkyGradient } from './weather-day-scenes'
import { bayerThreshold, hash2d, type PixelSurface, type Rgb } from './weather-palettes'
import {
  drawAuroraRibbon,
  drawLanternCabin,
  drawPixelPine,
  drawRimLitCloud,
  drawRingedPlanet,
} from './weather-sprites'

export function paintNightScene(s: PixelSurface, clockSec: number): void {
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

export function paintSnowScene(s: PixelSurface, clockSec: number): void {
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
