import { describe, expect, test } from 'bun:test'
import { coveredPose, coveredShare } from './deck-math'

describe('home cards that cover each other', () => {
  test('a card is untouched until the next one starts to cover it', () => {
    expect(coveredShare(-120, 314)).toBe(0)
    expect(coveredPose(0)).toEqual({ scale: 1, rotate: 0, lean: 0, drop: 0 })
  })

  test('the share follows the scroll and stops when the card is covered', () => {
    expect(coveredShare(157, 314)).toBe(0.5)
    expect(coveredShare(900, 314)).toBe(1)
    expect(coveredShare(10, 0)).toBe(0)
  })

  test('a covered card hides its raised corner', () => {
    const pose = coveredPose(1)
    const corner = 200 * pose.scale * Math.sin((pose.rotate * Math.PI) / 180)
    expect(pose.drop).toBeGreaterThan(corner)
  })

  test('the card keeps shrinking, turning and leaning back', () => {
    const poses = [0, 0.25, 0.5, 0.75, 1].map(coveredPose)
    for (let at = 1; at < poses.length; at += 1) {
      const before = poses[at - 1]
      const now = poses[at]
      if (!before || !now) throw new Error('missing pose')
      expect(now.scale).toBeLessThan(before.scale)
      expect(now.rotate).toBeGreaterThan(before.rotate)
      expect(now.lean).toBeGreaterThan(before.lean)
    }
  })
})
