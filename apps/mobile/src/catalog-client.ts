import {
  type CatalogCategory,
  type CatalogComponent,
  type CatalogListResponse,
  type CatalogSort,
  detailResponseSchema,
  listResponseSchema,
} from '@marketplace/shared'

export function parseCatalogList(payload: unknown): CatalogListResponse {
  return listResponseSchema.parse(payload)
}

export function parseCatalogDetail(payload: unknown): CatalogComponent {
  return detailResponseSchema.parse(payload).item
}

export interface FetchCatalogOptions {
  apiBaseUrl: string
  q?: string
  category?: CatalogCategory
  sort?: CatalogSort
  page?: number
  pageSize?: number
  fetchImpl?: typeof fetch
  signal?: AbortSignal
}

export async function fetchCatalogList(options: FetchCatalogOptions): Promise<CatalogListResponse> {
  const params = new URLSearchParams()
  if (options.q?.trim()) params.set('q', options.q.trim())
  if (options.category) params.set('category', options.category)
  if (options.sort) params.set('sort', options.sort)
  params.set('page', String(options.page ?? 1))
  params.set('pageSize', String(options.pageSize ?? 24))

  const fetchFn = options.fetchImpl ?? fetch
  const response = await fetchFn(`${options.apiBaseUrl}/components?${params.toString()}`, {
    headers: { Accept: 'application/json' },
    signal: options.signal,
  })
  if (!response.ok) {
    throw new Error(`Catalog request failed with status ${response.status}`)
  }
  return parseCatalogList(await response.json())
}
