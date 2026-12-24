import { describe, expect, test } from 'bun:test'
import { DOT_STRIDE, gridDots, layoutDots, letterDent, stepDots } from './press-math'

const noDraw = () => {}

describe('dot press', () => {
  test('keeps only the dots inside the cover-mapped hero', () => {
    const dots = layoutDots([720, 240, 1, 0, 0, 1], 400, 600)
    expect(dots.length).toBe(DOT_STRIDE)
    expect(dots[0]).toBeCloseTo(200, 6)
    expect(dots[1]).toBeCloseTo(300, 6)
  })

  test('a grid fills the area from its offset', () => {
    const dots = gridDots({ spacing: 24, offset: 12, radius: 1.5 }, 50, 30)
    expect(dots.length).toBe(2 * DOT_STRIDE)
    expect(dots[DOT_STRIDE]).toBe(36)
  })

  test('a pressed dot appears, then settles back to rest and stops', () => {
    const dots = [100, 100, 1, 0, 0, 0, 0, 0, 0]
    let drawn = 0
    for (let i = 0; i < 30; i += 1) {
      stepDots(dots, 104, 100, 1 / 60, () => {
        drawn += 1
      })
    }
    expect(drawn).toBeGreaterThan(20)
    expect(dots[4]).toBeGreaterThan(0.3)

    let moving = true
    let frames = 0
    while (moving && frames < 900) {
      moving = stepDots(dots, -9999, -9999, 1 / 60, noDraw)
      frames += 1
    }
    expect(moving).toBe(false)
    expect(dots.slice(3)).toEqual([0, 0, 0, 0, 0, 0])
  })
})

describe('letterDent', () => {
  test('sinks fully under the finger and ignores far letters', () => {
    const near = letterDent(50, 50, 50, 50, 10, 16, 64)
    expect(near.y).toBeCloseTo(5, 6)
    expect(letterDent(300, 50, 50, 50, 10, 16, 64)).toEqual({ x: 0, y: 0 })
  })
})
