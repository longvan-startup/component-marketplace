import { describe, expect, test } from 'bun:test'
import { clampMagneticOffset } from './sculpted-button-items'

describe('sculpted-buttons magnetic offset', () => {
  test('centers at 0 and clamps cleanly to max pull strength at corners', () => {
    expect(clampMagneticOffset(0.5, 0.5, 10)).toEqual({ x: 0, y: 0 })
    const corner = clampMagneticOffset(1, 0, 12)
    expect(corner.x).toBe(12)
    expect(corner.y).toBeLessThan(0)
    expect(Math.abs(corner.y)).toBeLessThanOrEqual(12)
  })
})
