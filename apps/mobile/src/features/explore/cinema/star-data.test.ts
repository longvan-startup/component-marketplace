import { describe, expect, test } from 'bun:test'
import { buildStars, letterOpacity } from './star-data'

test('the sky is the same on every run', () => {
  expect(buildStars(84)).toEqual(buildStars(84))
  expect(buildStars(84)).toHaveLength(84)
})

describe('letterOpacity', () => {
  test('letters light up in order and hold before the end', () => {
    expect(letterOpacity(0, 0, 40)).toBeCloseTo(0.22, 6)
    expect(letterOpacity(0.5, 0, 40)).toBe(1)
    expect(letterOpacity(0.5, 39, 40)).toBeCloseTo(0.22, 6)
    expect(letterOpacity(0.9, 39, 40)).toBe(1)
  })
})
