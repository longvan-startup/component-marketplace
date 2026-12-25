import { describe, expect, test } from 'bun:test'

import { fetchCatalogList, parseCatalogDetail, parseCatalogList } from './catalog-client'

const ITEM = {
  id: '00000000-0000-4000-8000-000000000001',
  slug: 'button',
  name: 'Button',
  summary: 'A button.',
  description: 'A button for the catalog.',
  category: 'react-component',
  tags: [],
  latestVersion: '0.1.0',
  author: 'Luva',
  isPublished: true,
  accessTier: 'free',
} as const

describe('catalog client', () => {
  test('accepts a catalog page from the shared contract', () => {
    const page = parseCatalogList({ items: [ITEM], page: 1, pageSize: 12, total: 1 })
    expect(page.items[0]?.slug).toBe('button')
    expect(page.items[0]?.accessTier).toBe('free')
  })

  test('rejects a payload that is not a catalog page', () => {
    expect(() => parseCatalogList({ items: [] })).toThrow()
  })

  test('parses single catalog detail envelope', () => {
    const detail = parseCatalogDetail({ item: ITEM })
    expect(detail.slug).toBe('button')
  })

  test('fetchCatalogList encodes query params and validates response', async () => {
    let seenUrl = ''
    const fakeFetch = (async (input: RequestInfo | URL) => {
      seenUrl = String(input)
      return new Response(JSON.stringify({ items: [ITEM], page: 1, pageSize: 24, total: 1 }), {
        status: 200,
      })
    }) as unknown as typeof fetch

    const page = await fetchCatalogList({
      apiBaseUrl: 'http://localhost:4000',
      q: 'button',
      category: 'react-component',
      fetchImpl: fakeFetch,
    })

    expect(seenUrl).toContain('/components?')
    expect(seenUrl).toContain('q=button')
    expect(seenUrl).toContain('category=react-component')
    expect(page.items).toHaveLength(1)
  })
})
