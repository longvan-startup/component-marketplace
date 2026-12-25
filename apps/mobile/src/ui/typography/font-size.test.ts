import { describe, expect, test } from 'bun:test'

import { nearestPixelSize } from './font-size'

const drawn = (size: number, scale: number) => Math.ceil(nearestPixelSize(size, scale) * scale)

describe('nearestPixelSize', () => {
  test('lands on the nearest pixel instead of the next one', () => {
    expect(drawn(13, 2.625)).toBe(34)
    expect(drawn(15, 2.625)).toBe(39)
    expect(drawn(14, 2.625)).toBe(37)
  })

  test('keeps sizes that already are whole pixels', () => {
    expect(drawn(16, 2.625)).toBe(42)
    expect(drawn(13, 3)).toBe(39)
  })

  test('follows the font scale of the reader', () => {
    expect(drawn(13, 2.625 * 1.3)).toBe(44)
  })
})
