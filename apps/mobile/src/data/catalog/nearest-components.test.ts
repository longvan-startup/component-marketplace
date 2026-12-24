import { describe, expect, test } from 'bun:test'

import { editDistance, nearestComponents } from './nearest-components'

const ITEMS = [
  { slug: 'stone-skip', name: 'Stone Skip' },
  { slug: 'stacked-bars', name: 'Stacked Bars' },
  { slug: 'glass-bubble', name: 'Glass Bubble' },
]

describe('nearest components', () => {
  test('counts edits', () => {
    expect(editDistance('skip', 'skp')).toBe(1)
    expect(editDistance('', 'abc')).toBe(3)
  })

  test('a misspelled name finds its component', () => {
    expect(nearestComponents('/stone-skp', ITEMS).map((item) => item.slug)).toEqual(['stone-skip'])
  })

  test('shared words count, unrelated addresses offer nothing', () => {
    expect(nearestComponents('/x/bars-chart', ITEMS)[0]?.slug).toBe('stacked-bars')
    expect(nearestComponents('/zzz', ITEMS)).toEqual([])
    expect(nearestComponents('/%E0%A4%A', ITEMS)).toEqual([])
  })
})
