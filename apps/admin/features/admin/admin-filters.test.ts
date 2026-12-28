import { describe, expect, test } from 'bun:test'
import { catalogHref, parseCatalogScope } from './admin-filters'

describe('admin catalog filters', () => {
  test('round-trips filters through the address', () => {
    const href = catalogHref({ status: 'draft', category: 'tool', tier: 'pro' })
    expect(href).toBe('/components?status=draft&category=tool&tier=pro')
    expect(parseCatalogScope(new URLSearchParams(href.split('?')[1]))).toEqual({
      status: 'draft',
      category: 'tool',
      tier: 'pro',
    })
  })

  test('drops unknown values', () => {
    const scope = parseCatalogScope(new URLSearchParams('status=x&category=y&tier=z'))
    expect(scope).toEqual({ status: 'all', category: null, tier: null })
    expect(catalogHref(scope)).toBe('/components')
  })
})
