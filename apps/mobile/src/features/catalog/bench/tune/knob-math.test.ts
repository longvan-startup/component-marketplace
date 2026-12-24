import { expect, test } from 'bun:test'

import { ratioOf, valueAt } from './knob-math'

test('snaps to steps without float tails', () => {
  expect(valueAt({ min: 0, max: 1, step: 0.1 }, 0.31)).toBe(0.3)
  expect(valueAt({ min: 10, max: 60, step: 5 }, 0.52)).toBe(35)
})

test('never leaves the range', () => {
  expect(valueAt({ min: 3, max: 10, step: 4 }, 1)).toBe(10)
  expect(ratioOf({ min: 3, max: 10 }, 99)).toBe(1)
  expect(ratioOf({ min: 5, max: 5 }, 5)).toBe(0)
})
