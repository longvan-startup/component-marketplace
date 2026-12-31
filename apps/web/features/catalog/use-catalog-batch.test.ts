import { describe, expect, test } from 'bun:test'
import { catalogBatchFor, fullRowLimit } from './use-catalog-batch'

const at = (rem: number) =>
  catalogBatchFor((media) => rem >= Number(/min-width: (\d+)rem/.exec(media)?.[1]))

describe('catalog batch', () => {
  test('is whole rows at every width, and shorter on a phone', () => {
    expect([100, 80, 50, 24].map((rem) => at(rem).batch)).toEqual([8, 9, 8, 4])
    for (const rem of [100, 80, 50, 24]) expect(at(rem).batch % at(rem).columns).toBe(0)
  })

  test('loading more fills the last row, even when Free ended in the middle of one', () => {
    expect(fullRowLimit(8, 0, 4)).toBe(8)
    expect(fullRowLimit(8, 8, 4)).toBe(16)
    expect(fullRowLimit(5, 8, 4)).toBe(16)
  })
})
