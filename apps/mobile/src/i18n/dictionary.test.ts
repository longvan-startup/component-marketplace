import { describe, expect, test } from 'bun:test'

import { DICTIONARIES, translate } from './dictionary'

describe('mobile bilingual dictionary', () => {
  test('VI and EN dictionaries contain the exact same translation keys', () => {
    const viKeys = Object.keys(DICTIONARIES.vi).sort()
    const enKeys = Object.keys(DICTIONARIES.en).sort()
    expect(enKeys).toEqual(viKeys)
  })

  test('every translation value is non-empty and free of em dashes (R-02)', () => {
    for (const locale of ['vi', 'en'] as const) {
      for (const [key, value] of Object.entries(DICTIONARIES[locale])) {
        expect(value.trim().length, `${locale}.${key} should not be empty`).toBeGreaterThan(0)
        expect(value.includes('—'), `${locale}.${key} must not contain em dash`).toBe(false)
      }
    }
  })

  test('translate returns localized copy for both languages', () => {
    expect(translate('vi', 'tabCatalog')).toBe('Danh mục')
    expect(translate('en', 'tabCatalog')).toBe('Catalog')
  })
})
