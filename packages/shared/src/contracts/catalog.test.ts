import { describe, expect, test } from 'bun:test'

import {
  adminComponentListItemSchema,
  adminComponentsListRequestSchema,
  adminComponentsListResponseSchema,
  type CatalogComponent,
  type CatalogListResponse,
  componentSchema,
  createComponentRequestSchema,
  detailResponseSchema,
  listRequestSchema,
  listResponseSchema,
  registryResponseSchema,
  updateComponentRequestSchema,
} from './catalog'

/** Valid public DTO fixture — mirrors what the api row mapper must emit. */
const VALID_COMPONENT = {
  id: '0d8f55a7-0c1f-4c2f-98a2-0fbb5f0f5ad1',
  slug: 'spring-card-stack',
  name: 'Spring Card Stack',
  summary: 'Stacked cards with spring stagger on hover and focus.',
  description: 'Long-form description of the spring card stack behavior.',
  category: 'animation',
  tags: ['motion', 'hover'],
  latestVersion: '1.2.0',
  author: 'van',
  isPublished: true,
} as const

const VALID_LIST_RESPONSE: CatalogListResponse = {
  items: [VALID_COMPONENT as CatalogComponent],
  page: 1,
  pageSize: 12,
  total: 1,
}

describe('componentSchema — public DTO', () => {
  test('valid payload PASSES and parses to the exported inferred type', () => {
    const parsed: CatalogComponent = componentSchema.parse(VALID_COMPONENT)
    expect(parsed.slug).toBe('spring-card-stack')
    expect(parsed.category).toBe('animation')
  })

  test('missing required field FAILS', () => {
    const { summary: _summary, ...broken } = VALID_COMPONENT
    expect(componentSchema.safeParse(broken).success).toBe(false)
  })

  test('wrong field type FAILS (tags must be an array)', () => {
    expect(componentSchema.safeParse({ ...VALID_COMPONENT, tags: 'motion' }).success).toBe(false)
  })

  test('malformed uuid / semver / slug FAIL', () => {
    expect(componentSchema.safeParse({ ...VALID_COMPONENT, id: 'not-a-uuid' }).success).toBe(false)
    expect(componentSchema.safeParse({ ...VALID_COMPONENT, latestVersion: '1.2' }).success).toBe(
      false,
    )
    expect(componentSchema.safeParse({ ...VALID_COMPONENT, slug: 'Not A Slug' }).success).toBe(
      false,
    )
  })

  test('DB-only/internal fields are STRIPPED from the parsed public DTO', () => {
    // A careless row spread cannot leak internals past the contract.
    const leaked = {
      ...VALID_COMPONENT,
      authorId: '3f0a95c2-6c22-4a0b-8cc7-aef8cfc7c20b',
      createdAt: '2026-10-24T00:00:00.000Z',
      updatedAt: '2026-10-24T00:00:00.000Z',
    }
    const parsed: CatalogComponent = componentSchema.parse(leaked)
    expect('authorId' in parsed).toBe(false)
    expect('createdAt' in parsed).toBe(false)
    expect('updatedAt' in parsed).toBe(false)
  })

  test('tags default to [] when omitted', () => {
    const { tags: _tags, ...withoutTags } = VALID_COMPONENT
    const parsed = componentSchema.parse(withoutTags)
    expect(parsed.tags).toEqual([])
  })

  test('accepts a zero-valued price as catalog metadata', () => {
    const parsed = componentSchema.parse({
      ...VALID_COMPONENT,
      price: { amountMinor: 0, currency: 'VND' },
      requiresPaymentForUpdate: false,
      accessTier: 'pro',
    })
    expect(parsed.price).toEqual({ amountMinor: 0, currency: 'VND' })
    expect(parsed.accessTier).toBe('pro')
    expect(
      componentSchema.safeParse({
        ...VALID_COMPONENT,
        price: { amountMinor: -1, currency: 'VND' },
      }).success,
    ).toBe(false)
    expect(
      componentSchema.safeParse({
        ...VALID_COMPONENT,
        price: { amountMinor: 0, currency: 'VND' },
        requiresPaymentForUpdate: true,
      }).success,
    ).toBe(false)
  })
})

describe('listRequestSchema — bounded pagination + sort', () => {
  test('denormalized string query (?page=2&pageSize=24 via GET) coerces correctly', () => {
    const parsed = listRequestSchema.parse({ page: '2', pageSize: '24', q: '  spring  ' })
    expect(parsed).toEqual({ q: 'spring', sort: 'newest', page: 2, pageSize: 24 })
  })

  test('defaults: empty query → page 1, pageSize 12, sort newest', () => {
    expect(listRequestSchema.parse({})).toEqual({ sort: 'newest', page: 1, pageSize: 12 })
  })

  test('zero / negative / oversized page & pageSize FAIL', () => {
    expect(listRequestSchema.safeParse({ page: 0 }).success).toBe(false)
    expect(listRequestSchema.safeParse({ page: -1 }).success).toBe(false)
    expect(listRequestSchema.safeParse({ page: 10_001 }).success).toBe(false)
    expect(listRequestSchema.safeParse({ pageSize: 0 }).success).toBe(false)
    expect(listRequestSchema.safeParse({ pageSize: 49 }).success).toBe(false)
  })

  test('unknown sort value FAILS', () => {
    expect(listRequestSchema.safeParse({ sort: 'cheapest' }).success).toBe(false)
  })
})

describe('listResponseSchema', () => {
  test('valid non-empty response PASSES', () => {
    expect(listResponseSchema.parse(VALID_LIST_RESPONSE)).toEqual(VALID_LIST_RESPONSE)
  })

  test('EMPTY list is a valid response (no matching rows ≠ error)', () => {
    expect(
      listResponseSchema.safeParse({ items: [], page: 3, pageSize: 12, total: 0 }).success,
    ).toBe(true)
  })

  test('negative or fractional total FAILS', () => {
    expect(listResponseSchema.safeParse({ ...VALID_LIST_RESPONSE, total: -1 }).success).toBe(false)
    expect(listResponseSchema.safeParse({ ...VALID_LIST_RESPONSE, total: 1.5 }).success).toBe(false)
  })

  test('item payloads violating componentSchema FAIL', () => {
    const broken = {
      ...VALID_LIST_RESPONSE,
      items: [{ ...VALID_COMPONENT, isPublished: 'yes' }],
    }
    expect(listResponseSchema.safeParse(broken).success).toBe(false)
  })
})

describe('adminComponentsListRequestSchema — status filter and pagination', () => {
  test('defaults to both publication states, newest sort, and the catalog pagination defaults', () => {
    expect(adminComponentsListRequestSchema.parse({})).toEqual({
      sort: 'newest',
      page: 1,
      pageSize: 12,
    })
  })

  test('parses the exact published query strings to booleans', () => {
    expect(adminComponentsListRequestSchema.parse({ published: 'true' }).published).toBe(true)
    expect(adminComponentsListRequestSchema.parse({ published: 'false' }).published).toBe(false)
  })

  test('rejects invalid or repeated published query values', () => {
    expect(adminComponentsListRequestSchema.safeParse({ published: 'yes' }).success).toBe(false)
    expect(
      adminComponentsListRequestSchema.safeParse({ published: ['true', 'false'] }).success,
    ).toBe(false)
  })
})

describe('adminComponentsListResponseSchema — minimal admin list DTO', () => {
  const item = {
    slug: 'spring-card-stack',
    name: 'Spring Card Stack',
    category: 'animation',
    accessTier: 'free',
    isPublished: false,
    latestVersion: '1.2.0',
  } as const

  test('accepts both draft and published rows in the paginated response', () => {
    expect(
      adminComponentsListResponseSchema.parse({
        items: [item, { ...item, slug: 'published-card', isPublished: true }],
        page: 1,
        pageSize: 12,
        total: 2,
      }).items,
    ).toHaveLength(2)
  })

  test('rejects an invalid status and strips fields outside the admin DTO', () => {
    expect(adminComponentListItemSchema.safeParse({ ...item, isPublished: 'false' }).success).toBe(
      false,
    )
    expect(
      adminComponentListItemSchema.parse({ ...item, authorId: 'internal' }),
    ).not.toHaveProperty('authorId')
  })
})

describe('detailResponseSchema — single-item envelope', () => {
  test('valid wrapped detail PASSES', () => {
    const parsed = detailResponseSchema.parse({ item: VALID_COMPONENT })
    expect(parsed.item.slug).toBe('spring-card-stack')
  })

  test('bare unwrapped entity FAILS (envelope is required)', () => {
    expect(detailResponseSchema.safeParse(VALID_COMPONENT).success).toBe(false)
  })
})

describe('registryResponseSchema — versioned source contract', () => {
  const validRegistryResponse = {
    item: {
      slug: 'hero-section',
      version: '1.2.3',
      files: [{ path: 'src/index.tsx', content: 'export const Hero = () => null' }],
    },
  }

  test('accepts a versioned item with relative text files', () => {
    expect(registryResponseSchema.parse(validRegistryResponse)).toEqual(validRegistryResponse)
  })

  test('rejects traversal, hidden segments, absolute paths, and Windows separators', () => {
    for (const path of [
      '../secret.ts',
      'src/../../secret.ts',
      '.env',
      '/etc/passwd',
      'src\\index.ts',
    ]) {
      expect(
        registryResponseSchema.safeParse({
          ...validRegistryResponse,
          item: { ...validRegistryResponse.item, files: [{ path, content: 'x' }] },
        }).success,
      ).toBe(false)
    }
  })

  test('requires a valid version and at least one file', () => {
    expect(
      registryResponseSchema.safeParse({
        ...validRegistryResponse,
        item: { ...validRegistryResponse.item, version: 'latest', files: [] },
      }).success,
    ).toBe(false)
  })
})

const createBody = {
  name: 'Spring Card Stack',
  description: 'Long-form description of the spring card stack behavior.',
  category: 'animation' as const,
}

describe('accessTier — additive contract', () => {
  test('public DTO may omit accessTier', () => {
    expect(componentSchema.parse(VALID_COMPONENT).accessTier).toBeUndefined()
  })

  test('omitted accessTier on create defaults to free', () => {
    expect(createComponentRequestSchema.parse(createBody).accessTier).toBe('free')
  })

  test('unknown accessTier fails', () => {
    expect(
      createComponentRequestSchema.safeParse({ ...createBody, accessTier: 'team' }).success,
    ).toBe(false)
  })

  test('pro does not require a price', () => {
    const parsed = createComponentRequestSchema.parse({ ...createBody, accessTier: 'pro' })
    expect(parsed.accessTier).toBe('pro')
    expect(parsed.price).toBeNull()
    expect(parsed.requiresPaymentForUpdate).toBe(false)
  })

  test('zero price is allowed without treating it as a paid update', () => {
    const parsed = createComponentRequestSchema.parse({
      ...createBody,
      accessTier: 'pro',
      price: { amountMinor: 0, currency: 'VND' },
      requiresPaymentForUpdate: false,
    })
    expect(parsed.price).toEqual({ amountMinor: 0, currency: 'VND' })
    expect(parsed.requiresPaymentForUpdate).toBe(false)

    expect(
      createComponentRequestSchema.safeParse({
        ...createBody,
        price: { amountMinor: 0, currency: 'VND' },
        requiresPaymentForUpdate: true,
      }).success,
    ).toBe(false)
  })

  test('patch without accessTier leaves it undefined', () => {
    expect(updateComponentRequestSchema.parse({ name: 'Renamed' }).accessTier).toBeUndefined()
  })

  test('patch may set pro without a price', () => {
    expect(updateComponentRequestSchema.parse({ accessTier: 'pro' }).accessTier).toBe('pro')
  })

  test('deprecation fields are optional on read and trimmed/bounded on patch (#316)', () => {
    expect(componentSchema.parse(VALID_COMPONENT).isDeprecated).toBeUndefined()
    expect(
      componentSchema.parse({
        ...VALID_COMPONENT,
        isDeprecated: true,
        deprecationMessage: 'Use Button v2',
      }),
    ).toMatchObject({ isDeprecated: true, deprecationMessage: 'Use Button v2' })

    expect(updateComponentRequestSchema.parse({ name: 'Renamed' })).toEqual({ name: 'Renamed' })
    expect(
      updateComponentRequestSchema.parse({
        isDeprecated: true,
        deprecationMessage: '  Use NewCard  ',
      }),
    ).toEqual({ isDeprecated: true, deprecationMessage: 'Use NewCard' })
    expect(updateComponentRequestSchema.parse({ deprecationMessage: null })).toEqual({
      deprecationMessage: null,
    })

    expect(updateComponentRequestSchema.safeParse({ deprecationMessage: '   ' }).success).toBe(
      false,
    )
    expect(
      updateComponentRequestSchema.safeParse({ deprecationMessage: 'x'.repeat(501) }).success,
    ).toBe(false)
  })
})

describe('type inference parity (no duplicated interface)', () => {
  test('`z.infer` output is assignable in both directions of the contract', () => {
    const parsed = componentSchema.parse(VALID_COMPONENT)
    // Compile-time: parsed must satisfy the exported DTO type and vice versa.
    const asDto: CatalogComponent = parsed
    const fromSchema: typeof parsed = asDto
    expect(fromSchema.name).toBe(VALID_COMPONENT.name)
  })
})
