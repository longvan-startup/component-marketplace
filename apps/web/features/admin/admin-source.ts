/**
 * Admin data layer — the ONLY module that knows how the admin pages reach the
 * backend. Same mock/HTTP/`API_MODE` split as `catalog-source.ts`.
 *
 * The API serves the admin list, create, update and publish toggles
 * (`apps/api/src/index.ts`, issue #111). Reading a draft's description and
 * tags needs `GET /admin/components/:slug` (#384); until then `details` reads
 * the public detail, which only knows published components.
 */
import {
  type AdminComponentListItem,
  adminComponentsListResponseSchema,
  type CatalogComponent,
  type CreateComponentRequest,
  detailResponseSchema,
  type UpdateComponentRequest,
} from '@marketplace/shared'
import { ApiClientError, apiFetchJson, apiMutateJson } from '../../lib/api-client'
import type { ApiMode } from '../auth/auth-source'
import { createMockAdminSource } from './admin-mock'

export type AdminItem = AdminComponentListItem
export type ComponentDetails = Pick<CatalogComponent, 'description' | 'tags'>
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
  /** Every component, drafts included, walking all pages of the admin list. */
  listAll(): Promise<AdminItem[]>
  create(input: CreateComponentInput): Promise<AdminItem>
  update(slug: string, patch: UpdateComponentRequest): Promise<AdminItem>
  setPublished(slug: string, published: boolean): Promise<AdminItem>
  /** Description and tags, or null when they cannot be read (drafts). */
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
    latestVersion: component.latestVersion,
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
    create: (input) => write('/admin/components', input),
    update: (slug, patch) => write(`/admin/components/${encodeURIComponent(slug)}`, patch, 'PATCH'),
    setPublished: (slug, published) =>
      write(
        `/admin/components/${encodeURIComponent(slug)}/${published ? 'publish' : 'unpublish'}`,
        {},
      ),
    details: async (slug) => {
      try {
        const payload = await apiFetchJson<unknown>(`/components/${encodeURIComponent(slug)}`, deps)
        const { description, tags } = detailResponseSchema.parse(payload).item
        return { description, tags }
      } catch {
        return null
      }
    },
  }
}

export function getAdminSource(mode: ApiMode, deps: HttpDeps = {}): AdminSource {
  return mode === 'live' ? createHttpAdminSource(deps) : createMockAdminSource()
}
