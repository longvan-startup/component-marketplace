/**
 * Admin data layer — the ONLY module that knows how the admin pages reach the
 * backend. Same mock/HTTP/`API_MODE` split as `catalog-source.ts`.
 *
 * Uses the admin endpoints (`apps/api/src/admin/routes.ts`, issues #111, #384, #459, #482, #485):
 * list (server-side search/filter/sort), detail (including drafts + deprecation),
 * create, update, publish toggles, catalog/user stats, install stats, and users.
 */
import {
  type AdminComponentListItem,
  type AdminComponentsListRequest,
  type AdminComponentsListResponse,
  type AdminInstallStatsRange,
  type AdminInstallStatsResponse,
  type AdminStatsResponse,
  type AdminUsersListRequest,
  type AdminUsersListResponse,
  adminComponentDetailResponseSchema,
  adminComponentsListResponseSchema,
  adminInstallStatsResponseSchema,
  adminStatsResponseSchema,
  adminUsersListResponseSchema,
  type CatalogComponent,
  type CreateComponentRequest,
  detailResponseSchema,
  type UpdateComponentRequest,
} from '@marketplace/shared'
import { ApiClientError, apiFetchJson, apiMutateJson } from '@marketplace/web-kit/lib/api-client'
import type { ApiMode } from '@marketplace/web-kit/session/auth-source'
import { createMockAdminSource } from './admin-mock'

export type AdminItem = AdminComponentListItem
export type ComponentDetails = Pick<
  CatalogComponent,
  'description' | 'tags' | 'isDeprecated' | 'deprecationMessage'
>
export type CreateComponentInput = Omit<
  CreateComponentRequest,
  'price' | 'requiresPaymentForUpdate'
> &
  Partial<Pick<CreateComponentRequest, 'price' | 'requiresPaymentForUpdate'>>

/** Why the admin pages cannot load: not signed in, not an admin, or the API is down. */
export type AdminBlock = 'signin' | 'denied' | 'unavailable'

export class AdminAccessError extends Error {
  readonly block: AdminBlock
  constructor(block: AdminBlock) {
    super(`Admin access blocked: ${block}`)
    this.name = 'AdminAccessError'
    this.block = block
  }
}

/** A rejected write. `code` is the API's machine-readable code, e.g. `SLUG_CONFLICT`. */
export class AdminRequestError extends Error {
  readonly status: number
  readonly code?: string
  constructor(status: number, message: string, code?: string) {
    super(message)
    this.name = 'AdminRequestError'
    this.status = status
    this.code = code
  }
}

export interface AdminSource {
  /** Server-filtered, sorted, paginated admin components list (#482). */
  list(query?: AdminComponentsListRequest): Promise<AdminComponentsListResponse>
  /** Every component, drafts included, walking all pages of the admin list. */
  listAll(): Promise<AdminItem[]>
  /** Authoritative catalog and user counters from `/admin/stats`. */
  stats(): Promise<AdminStatsResponse>
  /** Hourly/daily UTC install rollup stats from `/admin/stats/installs` (#459). */
  installStats(range?: AdminInstallStatsRange): Promise<AdminInstallStatsResponse>
  /** Paginated users directory from `/admin/users`. */
  listUsers(query?: AdminUsersListRequest): Promise<AdminUsersListResponse>
  create(input: CreateComponentInput): Promise<AdminItem>
  update(slug: string, patch: UpdateComponentRequest): Promise<AdminItem>
  setPublished(slug: string, published: boolean): Promise<AdminItem>
  /** Full description, tags, and deprecation state for any component, including drafts. */
  details(slug: string): Promise<ComponentDetails | null>
}

/** The list row of a full component, as the admin list would return it. */
export function toAdminItem(component: CatalogComponent): AdminItem {
  return {
    slug: component.slug,
    name: component.name,
    category: component.category,
    accessTier: component.accessTier ?? 'free',
    isPublished: component.isPublished,
    isDeprecated: component.isDeprecated ?? false,
    latestVersion: component.latestVersion,
    installCount: component.installCount ?? 0,
  }
}

const PAGE_SIZE = 48
const MAX_PAGES = 25

function toAccessError(error: unknown): unknown {
  if (!(error instanceof ApiClientError)) return error
  if (error.status === 401) return new AdminAccessError('signin')
  if (error.status === 403) return new AdminAccessError('denied')
  if (error.status === 0 || error.status >= 500) return new AdminAccessError('unavailable')
  return new AdminRequestError(error.status, error.message, error.code)
}

function buildComponentsQueryString(query: AdminComponentsListRequest = {}): string {
  const params = new URLSearchParams()
  if (query.published !== undefined) params.set('published', String(query.published))
  if (query.q?.trim()) params.set('q', query.q.trim())
  if (query.category) params.set('category', query.category)
  if (query.accessTier) params.set('accessTier', query.accessTier)
  if (query.sort) params.set('sort', query.sort)
  if (query.page !== undefined) params.set('page', String(query.page))
  if (query.pageSize !== undefined) params.set('pageSize', String(query.pageSize))
  const text = params.toString()
  return text ? `?${text}` : ''
}

function buildUsersQueryString(query: AdminUsersListRequest = {}): string {
  const params = new URLSearchParams()
  if (query.q?.trim()) params.set('q', query.q.trim())
  if (query.role) params.set('role', query.role)
  if (query.plan) params.set('plan', query.plan)
  if (query.page !== undefined) params.set('page', String(query.page))
  if (query.pageSize !== undefined) params.set('pageSize', String(query.pageSize))
  const text = params.toString()
  return text ? `?${text}` : ''
}

interface HttpDeps {
  fetchImpl?: typeof fetch
  publicApiUrl?: string
  runtime?: 'browser' | 'server'
}

export function createHttpAdminSource(deps: HttpDeps = {}): AdminSource {
  const options = { ...deps, credentials: 'include' as const }
  const write = async (path: string, body: unknown, method: 'POST' | 'PATCH' = 'POST') => {
    try {
      const payload = await apiMutateJson<unknown>(path, body, { ...options, method })
      return toAdminItem(detailResponseSchema.parse(payload).item)
    } catch (error) {
      throw toAccessError(error)
    }
  }
  return {
    list: async (query) => {
      try {
        const payload = await apiFetchJson<unknown>(
          `/admin/components${buildComponentsQueryString(query)}`,
          options,
        )
        return adminComponentsListResponseSchema.parse(payload)
      } catch (error) {
        throw toAccessError(error)
      }
    },
    listAll: async () => {
      const items: AdminItem[] = []
      try {
        for (let page = 1; page <= MAX_PAGES; page += 1) {
          const payload = await apiFetchJson<unknown>(
            `/admin/components?page=${page}&pageSize=${PAGE_SIZE}`,
            options,
          )
          const result = adminComponentsListResponseSchema.parse(payload)
          items.push(...result.items)
          if (result.items.length === 0 || items.length >= result.total) break
        }
      } catch (error) {
        throw toAccessError(error)
      }
      return items
    },
    stats: async () => {
      try {
        const payload = await apiFetchJson<unknown>('/admin/stats', options)
        return adminStatsResponseSchema.parse(payload)
      } catch (error) {
        throw toAccessError(error)
      }
    },
    installStats: async (range = '7d') => {
      try {
        const payload = await apiFetchJson<unknown>(
          `/admin/stats/installs?range=${encodeURIComponent(range)}`,
          options,
        )
        return adminInstallStatsResponseSchema.parse(payload)
      } catch (error) {
        throw toAccessError(error)
      }
    },
    listUsers: async (query) => {
      try {
        const payload = await apiFetchJson<unknown>(
          `/admin/users${buildUsersQueryString(query)}`,
          options,
        )
        return adminUsersListResponseSchema.parse(payload)
      } catch (error) {
        throw toAccessError(error)
      }
    },
    create: (input) => write('/admin/components', input),
    update: (slug, patch) => write(`/admin/components/${encodeURIComponent(slug)}`, patch, 'PATCH'),
    setPublished: (slug, published) =>
      write(
        `/admin/components/${encodeURIComponent(slug)}/${published ? 'publish' : 'unpublish'}`,
        {},
      ),
    details: async (slug) => {
      try {
        const payload = await apiFetchJson<unknown>(
          `/admin/components/${encodeURIComponent(slug)}`,
          options,
        )
        const { description, tags, isDeprecated, deprecationMessage } =
          adminComponentDetailResponseSchema.parse(payload).item
        return {
          description,
          tags,
          isDeprecated: isDeprecated ?? false,
          deprecationMessage: isDeprecated ? (deprecationMessage ?? null) : null,
        }
      } catch (error) {
        if (error instanceof ApiClientError && (error.status === 401 || error.status === 403)) {
          throw toAccessError(error)
        }
        return null
      }
    },
  }
}

export function getAdminSource(mode: ApiMode, deps: HttpDeps = {}): AdminSource {
  return mode === 'live' ? createHttpAdminSource(deps) : createMockAdminSource()
}
