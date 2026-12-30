import { describe, expect, test } from 'bun:test'
import { MOCK_COMPONENTS } from '../../mocks/components'
import {
  CATALOG_COLLECTIONS,
  COLLECTION_IDS,
  deriveCollectionCounts,
  getCollectionDef,
  itemMatchesCollection,
  parseCollectionId,
} from './catalog-collections'

describe('catalog UI pattern groups', () => {
  test('every published mock component belongs to at least one UI pattern group', () => {
    for (const item of MOCK_COMPONENTS) {
      const matched = CATALOG_COLLECTIONS.filter((col) => itemMatchesCollection(item, col.id))
      expect(
        matched.length,
        `Component "${item.slug}" should match at least one UI pattern group`,
      ).toBeGreaterThanOrEqual(1)
    }
  })

  test('maps flagship components to natural UI patterns and supports multi-group overlap', () => {
    const volume = MOCK_COMPONENTS.find((i) => i.slug === 'tactile-volume-slider')
    const shelf = MOCK_COMPONENTS.find((i) => i.slug === 'manga-volume-shelf')
    const qr = MOCK_COMPONENTS.find((i) => i.slug === 'vietqr-transfer-pad')
    const shader = MOCK_COMPONENTS.find((i) => i.slug === 'fluid-ink-ribbon')
    expect(volume && shelf && qr && shader).toBeDefined()
    if (!volume || !shelf || !qr || !shader) return

    expect(itemMatchesCollection(volume, 'controls')).toBe(true)
    expect(itemMatchesCollection(volume, 'media')).toBe(true)
    expect(itemMatchesCollection(shelf, 'cards')).toBe(true)
    expect(itemMatchesCollection(qr, 'controls')).toBe(true)
    expect(itemMatchesCollection(shader, 'backgrounds')).toBe(true)
  })

  test('derives accurate group counts and parses valid/invalid IDs cleanly', () => {
    const counts = deriveCollectionCounts(MOCK_COMPONENTS)
    expect(counts.all).toBe(MOCK_COMPONENTS.length)
    for (const id of COLLECTION_IDS) {
      expect(counts[id]).toBeGreaterThan(0)
      expect(parseCollectionId(id)).toBe(id)
      expect(parseCollectionId(`  ${id.toUpperCase()}  `)).toBe(id)
      expect(getCollectionDef(id).id).toBe(id)
    }
    expect(parseCollectionId('unknown-pattern')).toBeUndefined()
    expect(parseCollectionId(['controls'])).toBeUndefined()
    expect(parseCollectionId(undefined)).toBeUndefined()
  })
})
