import { describe, expect, test } from 'bun:test'
import {
  computeArcPose,
  dockWaveScale,
  shortestRingDelta,
  stepRingSpring,
  wrapRingIndex,
} from './featured-arc-math'

describe('featured 3D spatial arc math', () => {
  test('wraps shortest delta cleanly across ring seam', () => {
    expect(shortestRingDelta(0, 6, 7)).toBe(1)
    expect(shortestRingDelta(6, 0, 7)).toBe(-1)
    expect(shortestRingDelta(3, 3, 7)).toBe(0)
    expect(wrapRingIndex(-1, 7)).toBe(6)
    expect(wrapRingIndex(8, 7)).toBe(1)
  })

  test('places centerpiece card flat in foreground and recesses flanks into 3D space', () => {
    const center = computeArcPose(0, 0, false)
    const right = computeArcPose(1, 0, false)
    const far = computeArcPose(3.5, 0, false)

    expect(center.xPx).toBe(0)
    expect(center.zPx).toBe(0)
    expect(center.scale).toBe(1)
    expect(center.blurPx).toBe(0)
    expect(center.zIndex).toBe(100)

    expect(right.xPx).toBeGreaterThan(200)
    expect(right.zPx).toBeLessThan(-100)
    expect(right.rotateYDeg).toBeLessThan(-15)
    expect(right.zIndex).toBeLessThan(center.zIndex)

    expect(far.visible).toBe(false)
    expect(far.opacity).toBe(0)
  })

  test('damped spring settles cleanly onto target with zero residual velocity', () => {
    let pos = 0
    let vel = 4.2
    let settled = false
    for (let i = 0; i < 240; i += 1) {
      const next = stepRingSpring(pos, vel, 1, 1 / 60)
      pos = next.pos
      vel = next.vel
      if (next.settled) {
        settled = true
        break
      }
    }
    expect(settled).toBe(true)
    expect(pos).toBe(1)
    expect(vel).toBe(0)
  })

  test('dock magnification peaks under cursor and decays smoothly for neighbors', () => {
    const peak = dockWaveScale(2, 2)
    const neighbor = dockWaveScale(3, 2)
    const far = dockWaveScale(6, 2)
    expect(peak).toBeGreaterThan(1.3)
    expect(neighbor).toBeGreaterThan(1.1)
    expect(neighbor).toBeLessThan(peak)
    expect(far).toBeCloseTo(1, 2)
  })
})
