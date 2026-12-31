/**
 * 160x90 16-bit pixel-art weather diorama renderer with 4x4 Bayer dithering,
 * sculpted rim-lit clouds, aurora skies, ringed planet, lantern reflections,
 * and animated weather particles.
 */
import { paintRainScene, paintSunnyScene } from './weather-day-scenes'
import { paintNightScene, paintSnowScene } from './weather-night-scenes'
import { PixelSurface, type PixelWeatherKind } from './weather-palettes'

export { type PixelWeatherKind, WEATHER_PRESETS } from './weather-palettes'

export const DIORAMA_WIDTH = 160
export const DIORAMA_HEIGHT = 90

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
