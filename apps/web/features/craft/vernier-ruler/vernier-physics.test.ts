import { describe, expect, test } from 'bun:test'
import {
  clampRulerValue,
  odometerDigits,
  RULER_MAX,
  RULER_MIN,
  stepRulerPhysics,
  tickHeightForOffset,
} from './vernier-physics'

describe('vernier-physics', () => {
  test('clamps values strictly within the optical scale bounds', () => {
    expect(clampRulerValue(-5)).toBe(RULER_MIN)
    expect(clampRulerValue(999)).toBe(RULER_MAX)
    expect(clampRulerValue(85)).toBe(85)
  })

  test('magnifies ticks closest to the center needle via Gaussian curve', () => {
    const center = tickHeightForOffset(50, 0, 14)
    const far = tickHeightForOffset(50, 120, 14)
    expect(center.isMajor).toBe(true)
    expect(center.height).toBeGreaterThan(far.height)
  })

  test('decays inertia velocity cleanly until settled', () => {
    let state = { value: 50, target: 50, velocity: 4, friction: 0.88 }
    for (let i = 0; i < 120; i += 1) {
      const next = stepRulerPhysics(state)
      state = { ...state, value: next.value, target: next.target, velocity: next.velocity }
      if (next.settled) break
    }
    const final = stepRulerPhysics(state)
    expect(final.settled).toBe(true)
    expect(final.value).toBeGreaterThan(50)
  })

  test('splits rounded values into three independent odometer digits', () => {
    expect(odometerDigits(50)).toEqual([0, 5, 0])
    expect(odometerDigits(135.4)).toEqual([1, 3, 5])
  })
})
