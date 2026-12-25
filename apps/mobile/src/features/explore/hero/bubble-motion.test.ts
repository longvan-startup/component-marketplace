import { describe, expect, test } from 'bun:test'
import { driftAt, driftOffsets, makeBubbles, PATH_S, STEP_S } from './bubble-motion'

function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
}

describe('hero bubbles', () => {
  test('five bubbles inside the web size and swell ranges', () => {
    const bubbles = makeBubbles(seeded(7))
    expect(bubbles).toHaveLength(5)
    for (const bubble of bubbles) {
      expect(bubble.size).toBeGreaterThanOrEqual(155)
      expect(bubble.size).toBeLessThanOrEqual(250)
      expect(bubble.pulseMax).toBeGreaterThanOrEqual(1.05)
      expect(bubble.pulseMax).toBeLessThanOrEqual(1.15)
    }
  })

  test('the path starts at rest and never moves faster than 50px a second', () => {
    const random = seeded(11)
    const [bubble] = makeBubbles(random)
    if (!bubble) throw new Error('no bubble')
    const offsets = driftOffsets(411, 560, bubble, random)
    expect(offsets.length).toBe((PATH_S / STEP_S + 1) * 2)
    expect(driftAt(offsets, 0, 0)).toBe(0)
    expect(driftAt(offsets, 0, 1)).toBe(0)
    /* the first step may jump back inside when a bubble starts past an edge */
    for (let i = 2; i < offsets.length / 2; i += 1) {
      const dx = (offsets[i * 2] ?? 0) - (offsets[i * 2 - 2] ?? 0)
      const dy = (offsets[i * 2 + 1] ?? 0) - (offsets[i * 2 - 1] ?? 0)
      expect(Math.hypot(dx, dy)).toBeLessThanOrEqual(50 * STEP_S + 0.01)
    }
  })

  test('driftAt reads halfway between two points', () => {
    expect(driftAt([0, 0, 10, 20], STEP_S / 2, 0)).toBeCloseTo(5, 6)
    expect(driftAt([0, 0, 10, 20], STEP_S / 2, 1)).toBeCloseTo(10, 6)
    expect(driftAt([0, 0, 10, 20], 99, 1)).toBeCloseTo(20, 6)
  })
})
