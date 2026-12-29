import { describe, expect, test } from 'bun:test'
import { MOCK_COMPONENTS } from '../../mocks/components'
import {
  createHttpCatalogSource,
  createMockCatalogSource,
  parseCatalogQuery,
  resolveApiMode,
} from './catalog-source'

const mockSource = createMockCatalogSource()

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

describe('mock catalog source', () => {
  test('lists all fixtures with sane paging metadata', async () => {
    const result = await mockSource.list()
    expect(result.total).toBe(MOCK_COMPONENTS.length)
    expect(result.page).toBe(1)
    expect(result.items.length).toBeGreaterThan(0)
  })

  test('filters by q across name, summary and tags (case-insensitive)', async () => {
    const byName = await mockSource.list({ q: 'VERNIER' })
    expect(byName.items.map((item) => item.slug)).toEqual(['vernier-ruler'])

    const byTag = await mockSource.list({ q: 'odometer' })
    expect(byTag.items.length).toBe(1)
    expect(byTag.items[0]?.slug).toBe('vernier-ruler')
  })

  test('filters by category', async () => {
    const expectedToolCount = MOCK_COMPONENTS.filter(
      (item) => item.category === 'tool' && item.isPublished,
    ).length
    const result = await mockSource.list({ category: 'tool' })
    expect(result.items.every((item) => item.category === 'tool')).toBe(true)
    expect(result.total).toBe(expectedToolCount)
  })

  test('filters by tag case-insensitively like GET /components?tag=', async () => {
    const result = await mockSource.list({ tag: 'ODOMETER' })
    expect(result.items.map((item) => item.slug)).toEqual(['vernier-ruler'])
    expect(result.total).toBe(1)

    const combined = await mockSource.list({ category: 'tool', tag: 'odometer' })
    expect(combined.items).toEqual([])
    expect(combined.total).toBe(0)
  })

  test('paginates deterministically', async () => {
    const page1 = await mockSource.list({ pageSize: 4, page: 1 })
    const page2 = await mockSource.list({ pageSize: 4, page: 2 })
    const page3 = await mockSource.list({ pageSize: 4, page: 3 })
    expect(page1.items.length).toBe(4)
    expect(page1.total).toBe(MOCK_COMPONENTS.length)
    expect(page2.items.length).toBe(Math.min(4, MOCK_COMPONENTS.length - 4))
    expect(page3.items.length).toBe(Math.min(4, Math.max(0, MOCK_COMPONENTS.length - 8)))
    const page1Slugs = new Set(page1.items.map((item) => item.slug))
    expect(page2.items.every((item) => !page1Slugs.has(item.slug))).toBe(true)
    expect(
      page3.items.every(
        (item) =>
          !page1Slugs.has(item.slug) &&
          !page2.items.some((previous) => previous.slug === item.slug),
      ),
    ).toBe(true)
  })

  test('detail returns published item by slug and null for unknown', async () => {
    const found = await mockSource.detail('vernier-ruler')
    expect(found?.name).toBe('Tactile Vernier Ruler')

    const draftFixture = MOCK_COMPONENTS[0]
    if (!draftFixture) throw new Error('Expected at least one mock component')
    const draftSource = createMockCatalogSource([
      { ...draftFixture, slug: 'draft-preview', isPublished: false },
    ])
    expect(await draftSource.detail('draft-preview')).toBeNull()

    expect(await mockSource.detail('nope')).toBeNull()
  })
})

describe('source selection + query parsing', () => {
  test('API_MODE defaults to mock even for unknown values', () => {
    // Pin the default: a local .env may set API_MODE=live for manual testing.
    delete process.env.API_MODE
    expect(resolveApiMode(undefined)).toBe('mock')
    expect(resolveApiMode('')).toBe('mock')
    expect(resolveApiMode('nonsense' as string | undefined)).toBe('mock')
    expect(resolveApiMode('live')).toBe('live')
  })

  test('parseCatalogQuery clamps page and keeps q', () => {
    expect(parseCatalogQuery({})).toEqual({ page: 1 })
    expect(parseCatalogQuery({ q: ' spring ' })).toEqual({ q: ' spring ', page: 1 })
    expect(parseCatalogQuery({ page: '3' })).toEqual({ page: 3 })
    expect(parseCatalogQuery({ page: '-9' })).toEqual({ page: 1 })
    expect(parseCatalogQuery({ page: '999999' })).toEqual({ page: 10000 })
    expect(parseCatalogQuery({ page: ['2'] })).toEqual({ page: 1 })
    expect(parseCatalogQuery({ category: 'tool' })).toEqual({ category: 'tool', page: 1 })
    expect(parseCatalogQuery({ category: 'nope' })).toEqual({ page: 1 })
    expect(parseCatalogQuery({ category: ['tool'] })).toEqual({ page: 1 })
    expect(parseCatalogQuery({ tag: ' GSAP ' })).toEqual({ tag: 'gsap', page: 1 })
    expect(parseCatalogQuery({ tag: '   ' })).toEqual({ page: 1 })
    expect(parseCatalogQuery({ tag: ['gsap'] })).toEqual({ page: 1 })
  })
})

describe('http catalog source (API_MODE=live only)', () => {
  test('list maps pinged payloads into the local shape', async () => {
    const source = createHttpCatalogSource({
      fetchImpl: async () =>
        jsonResponse(200, {
          items: [MOCK_COMPONENTS[0]],
          page: 2,
          pageSize: 11,
          total: 42,
        }),
      publicApiUrl: 'https://api.example.test',
    })
    const result = await source.list({ page: 2, pageSize: 11 })
    expect(result.total).toBe(42)
    expect(result.items.length).toBe(1)
  })

  test('list clamps pageSize to the API maximum', async () => {
    let requested = ''
    const source = createHttpCatalogSource({
      fetchImpl: async (input) => {
        requested = String(input)
        return jsonResponse(200, { items: [], page: 1, pageSize: 48, total: 0 })
      },
      publicApiUrl: 'https://api.example.test',
    })
    await source.list({ pageSize: 99, tag: 'GSAP' })
    expect(requested).toContain('pageSize=48')
    expect(requested).toContain('tag=gsap')
  })

  test('list turns a missing database into an empty unavailable catalog', async () => {
    const source = createHttpCatalogSource({
      fetchImpl: async () =>
        jsonResponse(503, { code: 'DATABASE_UNCONFIGURED', message: 'Database is not configured' }),
      publicApiUrl: 'https://api.example.test',
      retryDelaysMs: [0],
    })
    const result = await source.list({ pageSize: 4 })
    expect(result).toEqual({ items: [], page: 1, pageSize: 4, total: 0, unavailable: true })
  })

  test('list turns a server error into an empty unavailable catalog instead of throwing', async () => {
    const source = createHttpCatalogSource({
      fetchImpl: async () => jsonResponse(500, { message: 'Internal Server Error' }),
      publicApiUrl: 'https://api.example.test',
      retryDelaysMs: [0],
    })
    const result = await source.list({ pageSize: 4 })
    expect(result).toEqual({ items: [], page: 1, pageSize: 4, total: 0, unavailable: true })
  })

  test('list recovers automatically when a transient cold-start error succeeds on retry', async () => {
    let calls = 0
    const source = createHttpCatalogSource({
      fetchImpl: async () => {
        calls += 1
        if (calls === 1) return jsonResponse(503, { message: 'Neon waking up' })
        return jsonResponse(200, {
          items: [MOCK_COMPONENTS[0]],
          page: 1,
          pageSize: 12,
          total: 1,
        })
      },
      publicApiUrl: 'https://api.example.test',
      retryDelaysMs: [0, 0],
    })
    const result = await source.list({ pageSize: 12 })
    expect(calls).toBe(2)
    expect(result.unavailable).toBeUndefined()
    expect(result.items.length).toBe(1)
  })

  test('detail maps 404 and a missing database to null', async () => {
    const source = createHttpCatalogSource({
      fetchImpl: async () => jsonResponse(404, { error: 'not found' }),
      publicApiUrl: 'https://api.example.test',
      retryDelaysMs: [0],
    })
    expect(await source.detail('missing-slug')).toBeNull()

    const unconfigured = createHttpCatalogSource({
      fetchImpl: async () => jsonResponse(503, { code: 'DATABASE_UNCONFIGURED' }),
      publicApiUrl: 'https://api.example.test',
      retryDelaysMs: [0],
    })
    expect(await unconfigured.detail('vernier-ruler')).toBeNull()
  })

  test('detail unwraps the shared API envelope and returns the component row', async () => {
    const expected = MOCK_COMPONENTS.find((item) => item.slug === 'vernier-ruler')
    if (!expected) throw new Error('vernier-ruler fixture is required')

    const source = createHttpCatalogSource({
      fetchImpl: async () => jsonResponse(200, { item: expected }),
      publicApiUrl: 'https://api.example.test',
    })

    expect(await source.detail(expected.slug)).toEqual(expected)
  })

  test('detail surfaces non-404 failures as ApiClientError-ish throw', async () => {
    const source = createHttpCatalogSource({
      fetchImpl: async () => jsonResponse(500, {}),
      publicApiUrl: 'https://api.example.test',
      retryDelaysMs: [0],
    })
    await source.detail('broken').then(
      () => {
        throw new Error('expected rejection')
      },
      (error: Error) => {
        expect(error.message).toContain('500')
      },
    )
  })

  test('invalid slug short-circuits without a network call', async () => {
    let calls = 0
    const source = createHttpCatalogSource({
      fetchImpl: async () => {
        calls += 1
        return jsonResponse(200, null)
      },
      publicApiUrl: 'https://api.example.test',
    })
    expect(await source.detail('../injections')).toBeNull()
    expect(calls).toBe(0)
  })
})
