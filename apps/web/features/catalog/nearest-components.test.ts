import { describe, expect, test } from 'bun:test'
import { editDistance, lostWords, matchScore, nearestComponents } from './nearest-components'

const ITEMS = [
  { slug: 'stone-skip', name: 'Stone Skip' },
  { slug: 'stacked-bars', name: 'Stacked Bars' },
  { slug: 'glass-bubble', name: 'Glass Bubble' },
  { slug: 'split-flap', name: 'Split Flap' },
]

describe('nearestComponents', () => {
  test('edit distance counts single changes', () => {
    expect(editDistance('stoneskp', 'stoneskip')).toBe(1)
    expect(editDistance('', 'abc')).toBe(3)
    expect(editDistance('same', 'same')).toBe(0)
  })

  test('reads the last decoded path segment as words', () => {
    expect(lostWords('/components/Stone%20Skp/')).toEqual(['stone', 'skp'])
    expect(lostWords('/')).toEqual([])
    expect(lostWords('/%E0%A4%A')).toEqual(['e0', 'a4', 'a'])
  })

  test('a typo in a slug finds the component first', () => {
    expect(nearestComponents('/components/stone-skp', ITEMS)[0]?.slug).toBe('stone-skip')
    expect(nearestComponents('/glas-buble', ITEMS)[0]?.slug).toBe('glass-bubble')
  })

  test('a shared word is enough', () => {
    expect(nearestComponents('/bars', ITEMS).map((item) => item.slug)).toEqual(['stacked-bars'])
  })

  test('nothing close gives an empty list, and the limit holds', () => {
    expect(nearestComponents('/pricing-old', ITEMS)).toEqual([])
    expect(nearestComponents('/', ITEMS)).toEqual([])
    expect(nearestComponents('/s', ITEMS, 2).length).toBeLessThanOrEqual(2)
  })

  test('scores stay between 0 and 1', () => {
    for (const item of ITEMS) {
      const score = matchScore(['stone', 'skip'], item)
      expect(score).toBeGreaterThanOrEqual(0)
      expect(score).toBeLessThanOrEqual(1)
    }
  })
})
