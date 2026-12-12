import { describe, expect, it } from 'bun:test'
import { computeCardTilt, stepTiltSpring } from './metallic-card-data'

describe('metallic-card physics', () => {
  it('maps pointer corners cleanly to clamped tilt angles', () => {
    const center = computeCardTilt(0.5, 0.5, 16)
    expect(center.targetRx).toBe(0)
    expect(center.targetRy).toBe(0)
    expect(center.sheenX).toBe(50)

    const topRight = computeCardTilt(1, 0, 16)
    expect(topRight.targetRx).toBe(16)
    expect(topRight.targetRy).toBe(16)

    const overshot = computeCardTilt(2, -1, 12)
    expect(overshot.targetRx).toBe(12)
    expect(overshot.targetRy).toBe(12)
  })

  it('settles spring motion cleanly to zero velocity at target', () => {
    let state = { rx: 0, ry: 0, vx: 0, vy: 0, settled: false }
    for (let i = 0; i < 120; i += 1) {
      state = stepTiltSpring(state, 10, -8)
      if (state.settled) break
    }
    expect(state.settled).toBe(true)
    expect(state.rx).toBe(10)
    expect(state.ry).toBe(-8)
  })
})
