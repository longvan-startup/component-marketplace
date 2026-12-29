import { describe, expect, test } from 'bun:test'
import {
  buildSpreads,
  clampSpreadIndex,
  computeLeafLighting,
  DEFAULT_MANGA_PAGES,
  easePageTurn,
} from './spread-logic'

describe('manga-spread-reader helpers', () => {
  test('pairs pages into two-page spreads and handles odd trailing page', () => {
    const spreads = buildSpreads(DEFAULT_MANGA_PAGES)
    expect(spreads.length).toBe(3)
    expect(spreads[0]?.left.pageNumber).toBe(1)
    expect(spreads[0]?.right?.pageNumber).toBe(2)

    const odd = buildSpreads(DEFAULT_MANGA_PAGES.slice(0, 5))
    expect(odd.length).toBe(3)
    expect(odd[2]?.right).toBeNull()
  })

  test('clamps spread index safely within bounds', () => {
    expect(clampSpreadIndex(-3, 3)).toBe(0)
    expect(clampSpreadIndex(1, 3)).toBe(1)
    expect(clampSpreadIndex(9, 3)).toBe(2)
    expect(clampSpreadIndex(2, 0)).toBe(0)
  })

  test('computes realistic 3D leaf angle, shading peak at 90deg, and midpoint face swap', () => {
    const start = computeLeafLighting(0)
    expect(start.angleDeg).toBeCloseTo(0, 5)
    expect(start.showBackFace).toBe(false)
    expect(start.castOpacity).toBe(0)

    const mid = computeLeafLighting(0.5)
    expect(mid.angleDeg).toBe(-90)
    expect(mid.showBackFace).toBe(true)
    expect(mid.frontShade).toBeGreaterThan(0.25)
    expect(mid.castOpacity).toBeGreaterThan(0.25)

    const end = computeLeafLighting(1)
    expect(end.angleDeg).toBe(-180)
    expect(end.castOpacity).toBeCloseTo(0, 2)
    expect(easePageTurn(0)).toBe(0)
    expect(easePageTurn(1)).toBe(1)
  })
})
