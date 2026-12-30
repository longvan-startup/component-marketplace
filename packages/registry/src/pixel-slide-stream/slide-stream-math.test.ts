import { describe, expect, test } from 'bun:test'
import {
  computeColumnDissolve,
  computePixelParticle,
  DEFAULT_SLIDE_CARDS,
  stepTrackOffset,
} from './slide-stream-math'

describe('pixel-slide-stream math', () => {
  test('wraps seamless right-to-left track offset cleanly', () => {
    expect(stepTrackOffset(0, 80, 0.5, 500)).toBe(40)
    expect(stepTrackOffset(480, 80, 0.5, 500)).toBe(20)
    expect(stepTrackOffset(10, 0, 1, 0)).toBe(0)
  })

  test('identifies left disintegration, center solid, and right materialization zones', () => {
    const left = computeColumnDissolve(20, 800, 180)
    const center = computeColumnDissolve(400, 800, 180)
    const right = computeColumnDissolve(780, 800, 180)

    expect(left.side).toBe('left')
    expect(left.factor).toBeGreaterThan(0.5)
    expect(center.side).toBe('center')
    expect(center.factor).toBe(0)
    expect(right.side).toBe('right')
    expect(right.factor).toBeGreaterThan(0.5)
  })

  test('disperses left-edge pixels leftward and right-edge pixels from the right', () => {
    const solid = computePixelParticle(4, 4, 0, 'center', 8)
    const exiting = computePixelParticle(4, 4, 0.72, 'left', 8)
    const entering = computePixelParticle(4, 4, 0.72, 'right', 8)

    expect(solid.dx).toBe(0)
    expect(solid.alpha).toBe(1)
    expect(exiting.dx).toBeLessThan(0)
    expect(entering.dx).toBeGreaterThan(0)
    expect(DEFAULT_SLIDE_CARDS.length).toBeGreaterThanOrEqual(5)
  })
})
