import { describe, expect, test } from 'bun:test'
import {
  buildIsometricCubeDots,
  buildMountainRidgeDots,
  pickCubeGlyph,
} from './glyph-cube-geometry'

describe('glyph-morph-cube isometric lattice', () => {
  test('builds deduplicated dots across all three isometric faces', () => {
    const dots = buildIsometricCubeDots(9)
    const faces = new Set(dots.map((d) => d.face))
    expect(faces).toEqual(new Set(['top', 'left', 'right']))
    expect(dots.length).toBeGreaterThan(150)
    expect(dots.length).toBeLessThan(9 * 9 * 3) // shared edges deduplicated
  })

  test('sculpts a 3-layer mountain ridge silhouette with the same dot-glyph lattice', () => {
    const dots = buildMountainRidgeDots(12)
    const layers = new Set(dots.map((d) => d.face))
    expect(layers).toEqual(new Set(['top', 'left', 'right']))
    expect(dots.length).toBeGreaterThan(300)
  })

  test('picks deterministic symbols, digits, and binary characters', () => {
    expect('#@%*+=/&~^').toContain(pickCubeGlyph('symbols', 7, 3))
    expect('0123456789').toContain(pickCubeGlyph('numbers', 12, 5))
    expect('01').toContain(pickCubeGlyph('binary', 4, 2))
  })
})
