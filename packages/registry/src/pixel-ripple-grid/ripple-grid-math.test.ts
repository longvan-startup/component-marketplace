import { describe, expect, test } from 'bun:test'
import { quantizePixelStep, sampleSquareWaveEnergy } from './ripple-grid-math'

describe('pixel-ripple-grid math', () => {
  test('quantizes energy into 5 discrete 8-bit retro levels', () => {
    expect(quantizePixelStep(0.02)).toBe(0)
    expect(quantizePixelStep(0.2)).toBe(0.25)
    expect(quantizePixelStep(0.45)).toBe(0.5)
    expect(quantizePixelStep(0.7)).toBe(0.78)
    expect(quantizePixelStep(0.95)).toBe(1)
  })

  test('radiates Manhattan square wave peaks outward and fades cleanly', () => {
    const onRing = sampleSquareWaveEnergy(10, 5, { col: 5, row: 5, age: 0.5 }, 10)
    const far = sampleSquareWaveEnergy(20, 20, { col: 5, row: 5, age: 0.5 }, 10)
    expect(onRing).toBeGreaterThan(0.5)
    expect(far).toBe(0)
  })
})
