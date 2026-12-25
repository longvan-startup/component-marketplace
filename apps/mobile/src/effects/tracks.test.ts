import { expect, test } from 'bun:test'

import { buildTrack, sample } from './tracks'

test('holds the initial value, tweens, then holds the end value', () => {
  const track = buildTrack(1, [{ at: 1, duration: 2, to: 3, ease: 'none' }])
  expect(sample(track, 0)).toBe(1)
  expect(sample(track, 2)).toBe(2)
  expect(sample(track, 9)).toBe(3)
})

test('a later tween starts from where the earlier one was', () => {
  const track = buildTrack(0, [
    { at: 0, duration: 2, to: 10, ease: 'none' },
    { at: 1, duration: 1, to: 0, ease: 'none' },
  ])
  expect(sample(track, 1)).toBe(5)
  expect(sample(track, 1.5)).toBe(2.5)
})

test('an elastic tween overshoots and settles exactly', () => {
  const track = buildTrack(0, [{ at: 0, duration: 1, to: 1, ease: 'elastic', elastic: [1.1, 0.4] }])
  const values = Array.from({ length: 50 }, (_, i) => sample(track, i / 50))
  expect(Math.max(...values)).toBeGreaterThan(1.05)
  expect(sample(track, 1)).toBe(1)
})
