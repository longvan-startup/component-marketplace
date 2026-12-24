import { expect, test } from 'bun:test'

import { MOBILE_CATALOG_FIXTURES } from '../catalog/catalog-fixtures'
import { componentText, defaultValues, demoGuide, demoKnobs } from './demo'

test('every shipped component has a demo, a guide and both languages', () => {
  for (const item of MOBILE_CATALOG_FIXTURES) {
    for (const locale of ['vi', 'en'] as const) {
      expect(demoKnobs(item.slug, locale), item.slug).not.toBeNull()
      expect(demoGuide(item.slug, locale)?.usage, item.slug).toBeTruthy()
    }
    expect(componentText(item, 'vi').summary).not.toBe(componentText(item, 'en').summary)
  }
})

test('unknown slugs fall back to the item', () => {
  expect(demoKnobs('nope', 'vi')).toBeNull()
  expect(componentText({ slug: 'nope', summary: 'a', description: 'b' }, 'en').summary).toBe('a')
})

test('defaults come from the knobs', () => {
  const values = defaultValues(demoKnobs('glass-bubble', 'vi') ?? [])
  expect(Object.keys(values).length).toBeGreaterThan(0)
})
