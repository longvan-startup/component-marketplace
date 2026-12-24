import { describe, expect, test } from 'bun:test'

import { parseSavedSlugs, serializeSavedSlugs, toggleSavedSlug } from './favorites-logic'

describe('mobile favorites store helpers', () => {
  test('parseSavedSlugs filters invalid entries and deduplicates valid slugs', () => {
    expect(parseSavedSlugs(null)).toEqual([])
    expect(parseSavedSlugs('not-json')).toEqual([])
    expect(
      parseSavedSlugs(
        JSON.stringify(['vernier-ruler', 'BAD SLUG', 'image-accordion', 'vernier-ruler', 42]),
      ),
    ).toEqual(['vernier-ruler', 'image-accordion'])
  })

  test('toggleSavedSlug adds new slugs to the front and removes existing ones', () => {
    const added = toggleSavedSlug(['stone-skip'], 'vernier-ruler')
    expect(added).toEqual(['vernier-ruler', 'stone-skip'])
    expect(toggleSavedSlug(added, 'stone-skip')).toEqual(['vernier-ruler'])
  })

  test('serializeSavedSlugs round-trips cleanly', () => {
    const raw = serializeSavedSlugs(['tactile-controls', 'sculpted-buttons'])
    expect(parseSavedSlugs(raw)).toEqual(['tactile-controls', 'sculpted-buttons'])
  })
})
