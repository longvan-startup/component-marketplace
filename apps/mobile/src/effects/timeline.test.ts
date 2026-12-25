import { describe, expect, test } from 'bun:test'
import {
  backOut,
  cubicInOut,
  cubicOut,
  quartOut,
  repeatGap,
  segment,
  sineInOut,
  yoyo,
} from './timeline'

describe('GSAP eases', () => {
  test('every ease starts at 0 and ends at 1', () => {
    for (const ease of [
      sineInOut,
      cubicInOut,
      cubicOut,
      quartOut,
      (p: number) => backOut(p, 1.7),
    ]) {
      expect(ease(0)).toBeCloseTo(0, 6)
      expect(ease(1)).toBeCloseTo(1, 6)
    }
  })

  test('inOut eases pass the midpoint and back.out overshoots', () => {
    expect(sineInOut(0.5)).toBeCloseTo(0.5, 6)
    expect(cubicInOut(0.5)).toBeCloseTo(0.5, 6)
    expect(backOut(0.7, 1.7)).toBeGreaterThan(1)
  })
})

describe('repeat rules', () => {
  test('repeatGap holds the end value during the gap, then restarts', () => {
    expect(repeatGap(0.75, 1.5, 2.6)).toBeCloseTo(0.5, 6)
    expect(repeatGap(3, 1.5, 2.6)).toBe(1)
    expect(repeatGap(4.1, 1.5, 2.6)).toBeCloseTo(0, 6)
  })

  test('yoyo goes forward, waits, comes back', () => {
    expect(yoyo(0.2, 1, 0.5)).toBe(0)
    expect(yoyo(1, 1, 0.5)).toBeCloseTo(0.5, 6)
    expect(yoyo(1.1, 1, 0, 0.4)).toBe(1)
    expect(yoyo(1.9, 1, 0, 0.4)).toBeCloseTo(0.5, 6)
    expect(yoyo(2.6, 1, 0, 0.4)).toBe(0)
  })

  test('segment clamps outside its window', () => {
    expect(segment(0, 1, 2)).toBe(0)
    expect(segment(2, 1, 2)).toBe(0.5)
    expect(segment(9, 1, 2)).toBe(1)
  })
})
