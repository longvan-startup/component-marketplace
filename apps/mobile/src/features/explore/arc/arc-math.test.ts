import { describe, expect, test } from 'bun:test'
import { arcPose, depthScale, ringDelta, stepRing, wrapIndex } from './arc-math'

describe('ring', () => {
  test('takes the short way round', () => {
    expect(ringDelta(7, 0, 8)).toBe(-1)
    expect(ringDelta(1, 7, 8)).toBe(2)
    expect(wrapIndex(-1, 8)).toBe(7)
    expect(wrapIndex(8.4, 8)).toBe(0)
  })
})

describe('arcPose', () => {
  test('the centre card faces the viewer untouched', () => {
    const pose = arcPose(0, 0)
    expect(pose.x).toBeCloseTo(0, 6)
    expect(pose.scale).toBe(1)
    expect(pose.opacity).toBe(1)
    expect(pose.shade).toBe(0)
    expect(depthScale(pose.z)).toBeCloseTo(1, 6)
  })

  test('one step to the right matches the web pose', () => {
    const pose = arcPose(1, 0)
    expect(pose.x).toBeCloseTo(228, 6)
    expect(pose.y).toBeCloseTo(11, 6)
    expect(pose.z).toBeCloseTo(-115, 6)
    expect(pose.rotateY).toBe(-22)
    expect(pose.scale).toBeCloseTo(0.885, 6)
    expect(depthScale(pose.z)).toBeLessThan(1)
  })

  test('far cards are hidden', () => {
    expect(arcPose(4, 0).opacity).toBe(0)
  })
})

describe('stepRing', () => {
  test('settles exactly on the target', () => {
    let state = { position: 0, velocity: 0, settled: false }
    for (let i = 0; i < 400 && !state.settled; i += 1) {
      state = stepRing(state.position, state.velocity, 1, 1 / 60)
    }
    expect(state).toEqual({ position: 1, velocity: 0, settled: true })
  })
})
