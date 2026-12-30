import { describe, expect, test } from 'bun:test'
import { computeBrushBlockSize, computeDissolveBlockSize } from './dissolve-logic'

describe('pixel-dissolve-reveal math', () => {
  test('resolves sharp at endpoints and peaks in mosaic block size at midpoint', () => {
    expect(computeDissolveBlockSize(0, 20)).toBe(1)
    expect(computeDissolveBlockSize(1, 20)).toBe(1)
    expect(computeDissolveBlockSize(0.5, 20)).toBe(20)
    expect(computeDissolveBlockSize(0.25, 20)).toBeGreaterThan(4)
  })

  test('quantizes brush intensity into crisp pixel steps and stays sharp outside radius', () => {
    expect(computeBrushBlockSize(1, 20)).toBe(1)
    expect(computeBrushBlockSize(0, 20)).toBeGreaterThanOrEqual(18)
  })
})
