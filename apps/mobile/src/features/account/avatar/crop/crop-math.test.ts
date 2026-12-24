import { describe, expect, test } from 'bun:test'
import {
  clampCrop,
  coverScale,
  MAX_ZOOM,
  rubberBand,
  scaleAt,
  sourceSquare,
  zoomAround,
  zoomProgress,
} from './crop-math'

const WIDE = { width: 800, height: 400 }
const D = 200

describe('crop math', () => {
  test('cover scale fits the short side to the circle', () => {
    expect(coverScale(WIDE, D)).toBe(0.5)
  })

  test('clamp keeps the circle covered and the zoom in range', () => {
    expect(clampCrop({ scale: 0.1, x: 0, y: 0 }, WIDE, D).scale).toBe(0.5)
    expect(clampCrop({ scale: 99, x: 0, y: 0 }, WIDE, D).scale).toBe(0.5 * MAX_ZOOM)
    // at scale 0.5 the image is 400×200: x may move 100 each way, y not at all
    expect(clampCrop({ scale: 0.5, x: 500, y: -40 }, WIDE, D)).toEqual({ scale: 0.5, x: 100, y: 0 })
  })

  test('rubber band gives way less and less past the limit', () => {
    expect(rubberBand(50, 100)).toBe(50)
    const a = rubberBand(150, 100)
    const b = rubberBand(400, 100)
    expect(a).toBeGreaterThan(100)
    expect(a).toBeLessThan(150)
    expect(b - 100).toBeLessThan(120)
    expect(rubberBand(-150, 100)).toBe(-a)
  })

  test('zooming around a point keeps that point still', () => {
    const start = { scale: 1, x: 10, y: -20 }
    const anchor = { x: 60, y: 30 }
    const next = zoomAround(start, 2, anchor)
    // image point under the anchor: (anchor - offset) / scale
    expect((anchor.x - next.x) / next.scale).toBeCloseTo((anchor.x - start.x) / start.scale)
    expect((anchor.y - next.y) / next.scale).toBeCloseTo((anchor.y - start.y) / start.scale)
  })

  test('source square is the centred short side at cover scale', () => {
    expect(sourceSquare({ scale: 0.5, x: 0, y: 0 }, WIDE, D)).toEqual({ x: 200, y: 0, size: 400 })
    // moving the image right shows more of its left side
    expect(sourceSquare({ scale: 0.5, x: 100, y: 0 }, WIDE, D).x).toBe(0)
  })

  test('slider progress and scale are inverses', () => {
    expect(zoomProgress(scaleAt(0, WIDE, D), WIDE, D)).toBe(0)
    expect(zoomProgress(scaleAt(0.4, WIDE, D), WIDE, D)).toBeCloseTo(0.4)
    expect(zoomProgress(scaleAt(1, WIDE, D), WIDE, D)).toBe(1)
  })
})
