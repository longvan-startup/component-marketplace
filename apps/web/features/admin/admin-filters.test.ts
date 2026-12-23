import { describe, expect, test } from 'bun:test'
import { catalogHref, narrowItems, parseCatalogScope } from './admin-filters'
import type { AdminItem } from './admin-source'

const item = (slug: string, category: AdminItem['category'], accessTier: AdminItem['accessTier']) =>
  ({
    slug,
    name: slug,
    category,
    accessTier,
    isPublished: true,
    latestVersion: '1.0.0',
  }) as AdminItem

describe('admin catalog filters', () => {
  test('round-trips filters through the address', () => {
    const href = catalogHref({ status: 'draft', category: 'tool', tier: 'pro' })
    expect(href).toBe('/admin/components?status=draft&category=tool&tier=pro')
    expect(parseCatalogScope(new URLSearchParams(href.split('?')[1]))).toEqual({
      status: 'draft',
      category: 'tool',
      tier: 'pro',
    })
  })

  test('drops unknown values', () => {
    const scope = parseCatalogScope(new URLSearchParams('status=x&category=y&tier=z'))
    expect(scope).toEqual({ status: 'all', category: null, tier: null })
    expect(catalogHref(scope)).toBe('/admin/components')
  })

  test('narrows by tier and category together', () => {
    const items = [
      item('a', 'tool', 'pro'),
      item('b', 'tool', 'free'),
      item('c', 'animation', 'pro'),
    ]
    const rows = narrowItems(items, { status: 'all', category: 'tool', tier: 'pro' })
    expect(rows.map((row) => row.slug)).toEqual(['a'])
  })
})
