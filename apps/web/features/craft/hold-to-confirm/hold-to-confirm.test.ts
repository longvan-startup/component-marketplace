import { describe, expect, test } from 'bun:test'
import { stepHoldProgress } from './hold-confirm-audio'

describe('hold-to-confirm stepper', () => {
  test('advances proportionally while holding and latches at 1.0', () => {
    const mid = stepHoldProgress(0, true, 50, 1000)
    expect(mid.pct).toBeCloseTo(0.05, 3)
    expect(mid.latched).toBe(false)

    const done = stepHoldProgress(0.97, true, 50, 1000)
    expect(done.pct).toBe(1)
    expect(done.latched).toBe(true)
  })

  test('recoils cleanly back to zero when released early', () => {
    const back = stepHoldProgress(0.4, false, 48, 1200)
    expect(back.pct).toBeCloseTo(0.2, 2)
    expect(back.latched).toBe(false)

    const zero = stepHoldProgress(0.05, false, 50, 1200)
    expect(zero.pct).toBe(0)
  })
})
