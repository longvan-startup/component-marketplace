/** The catalog data layer is the only web module that selects its data source. */

import {
  type CatalogCategory,
  type CatalogComponent,
  catalogCategorySchema,
  detailResponseSchema,
} from '@marketplace/shared'
import { ApiClientError, apiFetchJson } from '@marketplace/web-kit/lib/api-client'
import { MOCK_COMPONENTS } from '../../mocks/components'
import { searchCatalogItems } from './catalog-search'

export type CatalogItem = CatalogComponent

export interface CatalogListQuery {
  q?: string
  category?: CatalogCategory
  tag?: string
  page?: number
  pageSize?: number
}

export interface CatalogListResult {
  items: CatalogItem[]
  page: number
  pageSize: number
  total: number
  /** True when the live API cannot serve the catalog (no database, or unreachable). */
  unavailable?: boolean
}

export interface CatalogSource {
  list(query?: CatalogListQuery): Promise<CatalogListResult>
  detail(slug: string): Promise<CatalogItem | null>
}

interface MockFilterSpec {
  q?: string
  category?: CatalogCategory
  tag?: string
  page: number
  pageSize: number
}

const CATEGORY_WEIGHT: Record<CatalogCategory, number> = {
  animation: 0,
  'react-component': 1,
  tool: 2,
}

function filterMockComponents(
  spec: MockFilterSpec,
  fixtures: readonly CatalogItem[],
): CatalogListResult {
  const { q, category, tag, page, pageSize } = spec
  const needle = q?.trim() ?? ''
  const tagNeedle = tag?.trim().toLowerCase() ?? ''
  const byCategory = category ? fixtures.filter((item) => item.category === category) : fixtures
  const byTag = tagNeedle
    ? byCategory.filter((item) => item.tags.some((entry) => entry.toLowerCase() === tagNeedle))
    : byCategory
  const filtered = needle
    ? searchCatalogItems(byTag, needle)
    : [...byTag].sort(
        (a, b) =>
          CATEGORY_WEIGHT[a.category] - CATEGORY_WEIGHT[b.category] ||
          b.latestVersion.localeCompare(a.latestVersion),
      )
  const start = (page - 1) * pageSize
  return { items: filtered.slice(start, start + pageSize), page, pageSize, total: filtered.length }
}

export function createMockCatalogSource(
  fixtures: readonly CatalogItem[] = MOCK_COMPONENTS,
): CatalogSource {
  return {
    list: async (query = {}) =>
      filterMockComponents(
        {
          q: query.q,
          category: query.category,
          tag: query.tag,
          page: Math.max(1, query.page ?? 1),
          pageSize: Math.max(1, query.pageSize ?? 12),
        },
        fixtures,
      ),
    detail: async (slug) => fixtures.find((item) => item.slug === slug && item.isPublished) ?? null,
  }
}

interface HttpDeps {
  fetchImpl?: typeof fetch
  publicApiUrl?: string
  internalApiUrl?: string
  runtime?: 'browser' | 'server'
  retryDelaysMs?: readonly number[]
}

const CATALOG_REVALIDATE_SECONDS = 60
const MAX_PAGE_SIZE = 48
const DEFAULT_RETRY_DELAYS_MS: readonly number[] = [300, 800]

const emptyCatalog = (query: CatalogListQuery): CatalogListResult => ({
  items: [],
  page: Math.max(1, query.page ?? 1),
  pageSize: Math.min(MAX_PAGE_SIZE, Math.max(1, query.pageSize ?? 12)),
  total: 0,
  unavailable: true,
})

const isCatalogUnavailable = (error: unknown) =>
  error instanceof ApiClientError && (error.status === 503 || error.status === 0)

const isTransientCatalogError = (error: unknown) =>
  error instanceof ApiClientError && (error.status === 0 || error.status >= 500)

const waitMs = (ms: number) =>
  ms <= 0 ? Promise.resolve() : new Promise<void>((resolve) => setTimeout(resolve, ms))

async function fetchCatalogJson<T>(path: string, deps: HttpDeps): Promise<T> {
  const delays = deps.retryDelaysMs ?? DEFAULT_RETRY_DELAYS_MS
  const isBrowser = deps.runtime === 'browser'
  let attempt = 0
  while (true) {
    try {
      return await apiFetchJson<T>(path, {
        revalidate: isBrowser || attempt > 0 ? undefined : CATALOG_REVALIDATE_SECONDS,
        runtime: deps.runtime,
        fetchImpl: deps.fetchImpl,
        publicApiUrl: deps.publicApiUrl,
        internalApiUrl: deps.internalApiUrl,
      })
    } catch (error) {
      if (!isTransientCatalogError(error) || attempt >= delays.length) throw error
      await waitMs(delays[attempt] ?? 0)
      attempt += 1
    }
  }
}

export function createHttpCatalogSource(deps: HttpDeps = {}): CatalogSource {
  return {
    list: async (query = {}) => {
      const params = new URLSearchParams()
      if (query.q) params.set('q', query.q)
      if (query.category) params.set('category', query.category)
      if (query.tag?.trim()) params.set('tag', query.tag.trim().toLowerCase())
      params.set('page', String(Math.max(1, query.page ?? 1)))
      params.set('pageSize', String(Math.min(MAX_PAGE_SIZE, Math.max(1, query.pageSize ?? 12))))
      const path = `/components?${params.toString()}`
      let payload: CatalogListResult
      try {
        payload = await fetchCatalogJson<CatalogListResult>(path, deps)
      } catch (error) {
        if (isTransientCatalogError(error)) return emptyCatalog(query)
        throw error
      }
      const items = Array.isArray(payload.items) ? payload.items : []
      return {
        items,
        page: typeof payload.page === 'number' ? payload.page : 1,
        pageSize: typeof payload.pageSize === 'number' ? payload.pageSize : items.length,
        total: typeof payload.total === 'number' ? payload.total : items.length,
      }
    },
    detail: async (slug) => {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return null
      try {
        const payload = await fetchCatalogJson<unknown>(`/components/${slug}`, deps)
        return detailResponseSchema.parse(payload).item
      } catch (error) {
        if (error instanceof ApiClientError && error.status === 404) return null
        if (isCatalogUnavailable(error)) return null
        throw error
      }
    },
  }
}

export type ApiMode = 'mock' | 'live'

export function resolveApiMode(mode = process.env.API_MODE): ApiMode {
  return mode === 'live' ? 'live' : 'mock'
}

export function getCatalogSource(deps: HttpDeps = {}): CatalogSource {
  return resolveApiMode() === 'live' ? createHttpCatalogSource(deps) : createMockCatalogSource()
}

/** Parse raw route searchParams into a safe catalog query (clamped page). */
export function parseCatalogQuery(raw: {
  q?: string | string[]
  category?: string | string[]
  tag?: string | string[]
  page?: string | string[]
}): CatalogListQuery & { page: number } {
  const q = typeof raw.q === 'string' ? raw.q : undefined
  const categoryRaw = typeof raw.category === 'string' ? raw.category : undefined
  const parsedCategory = categoryRaw ? catalogCategorySchema.safeParse(categoryRaw) : undefined
  const category = parsedCategory?.success ? parsedCategory.data : undefined
  const tagRaw = typeof raw.tag === 'string' ? raw.tag.trim().toLowerCase() : ''
  const tag = tagRaw.length > 0 && tagRaw.length <= 40 ? tagRaw : undefined
  const pageRaw = typeof raw.page === 'string' ? Number.parseInt(raw.page, 10) : NaN
  const page = Number.isNaN(pageRaw) ? 1 : Math.min(Math.max(1, pageRaw), 10_000)
  return {
    q,
    ...(category ? { category } : {}),
    ...(tag ? { tag } : {}),
    page,
  }
}
