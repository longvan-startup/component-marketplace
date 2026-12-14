import { describe, expect, test } from 'bun:test'
import { INK_PALETTES } from './fluid-ink-shader'

describe('fluid-ink-ribbon palettes', () => {
  test('defines normalized RGB triples and fallback CSS hues for all three palettes', () => {
    for (const palette of Object.values(INK_PALETTES)) {
      for (const ch of [...palette.deep, ...palette.mid, ...palette.hi]) {
        expect(ch).toBeGreaterThanOrEqual(0)
        expect(ch).toBeLessThanOrEqual(1)
      }
      expect(palette.css).toHaveLength(3)
    }
  })
})
