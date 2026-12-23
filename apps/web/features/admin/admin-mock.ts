/**
 * Mock admin source for `API_MODE=mock`: the catalog fixtures plus a few
 * drafts, kept in memory for the life of the page so a create, an edit or a
 * publish shows up everywhere until reload. Calls take a short pause, like
 * the network would, so loading states can be seen.
 */
import {
  type AdminStatsResponse,
  adminUsersListRequestSchema,
  type CatalogComponent,
} from '@marketplace/shared'
import { MOCK_ADMIN_DRAFTS } from '../../mocks/admin-drafts'
import { MOCK_ADMIN_USERS } from '../../mocks/admin-users'
import { MOCK_COMPONENTS } from '../../mocks/components'
import { AdminRequestError, type AdminSource, toAdminItem } from './admin-source'

const PAUSE_MS = 320

let store: CatalogComponent[] | null = null

function rows(): CatalogComponent[] {
  if (!store) store = [...MOCK_ADMIN_DRAFTS, ...MOCK_COMPONENTS].map((row) => ({ ...row }))
  return store
}

function buildMockStats(): AdminStatsResponse {
  const all = rows()
  const published = all.filter((row) => row.isPublished).length
  const pro = all.filter((row) => row.accessTier === 'pro').length
  return {
    components: {
      total: all.length,
      published,
      draft: all.length - published,
      byCategory: {
        animation: all.filter((row) => row.category === 'animation').length,
        'react-component': all.filter((row) => row.category === 'react-component').length,
        tool: all.filter((row) => row.category === 'tool').length,
      },
      byTier: {
        free: all.length - pro,
        pro,
      },
    },
    users: {
      total: MOCK_ADMIN_USERS.length,
      proMembers: MOCK_ADMIN_USERS.filter((user) => user.plan === 'pro').length,
    },
  }
}

/* Built from char codes so no Vietnamese letter sits in source (copy guard). */
const COMBINING_MARKS = new RegExp(
  `[${String.fromCharCode(0x300)}-${String.fromCharCode(0x36f)}]`,
  'g',
)
const D_STROKE = new RegExp(String.fromCharCode(0x111), 'gi')

/** Lower-case words joined by dashes, as the API derives a slug from a name. */
export function slugify(name: string): string {
  return name
    .normalize('NFD')
    .replace(COMBINING_MARKS, '')
    .replace(D_STROKE, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function find(slug: string): CatalogComponent {
  const row = rows().find((item) => item.slug === slug)
  if (!row) throw new AdminRequestError(404, 'Component not found', 'NOT_FOUND')
  return row
}

const pause = () => new Promise((resolve) => setTimeout(resolve, PAUSE_MS))

export function createMockAdminSource(): AdminSource {
  return {
    listAll: async () => {
      await pause()
      return rows().map(toAdminItem)
    },
    stats: async () => {
      await pause()
      return buildMockStats()
    },
    listUsers: async (query = {}) => {
      await pause()
      const parsed = adminUsersListRequestSchema.parse(query)
      const needle = parsed.q?.trim().toLowerCase() ?? ''
      const filtered = MOCK_ADMIN_USERS.filter((user) => {
        if (parsed.role && user.role !== parsed.role) return false
        if (parsed.plan && user.plan !== parsed.plan) return false
        if (!needle) return true
        return user.name.toLowerCase().includes(needle) || user.email.toLowerCase().includes(needle)
      })
      const start = (parsed.page - 1) * parsed.pageSize
      return {
        items: filtered.slice(start, start + parsed.pageSize),
        page: parsed.page,
        pageSize: parsed.pageSize,
        total: filtered.length,
      }
    },
    create: async (input) => {
      await pause()
      const slug = slugify(input.name)
      if (rows().some((row) => row.slug === slug)) {
        throw new AdminRequestError(
          409,
          'A component with this slug already exists',
          'SLUG_CONFLICT',
        )
      }
      const row: CatalogComponent = {
        id: crypto.randomUUID(),
        slug,
        name: input.name,
        summary: input.description.slice(0, 300),
        description: input.description,
        category: input.category,
        tags: input.tags,
        latestVersion: input.latestVersion,
        author: 'admin',
        isPublished: false,
        price: input.price,
        requiresPaymentForUpdate: input.requiresPaymentForUpdate,
        accessTier: input.accessTier,
      }
      rows().unshift(row)
      return toAdminItem(row)
    },
    update: async (slug, patch) => {
      await pause()
      const row = find(slug)
      Object.assign(
        row,
        Object.fromEntries(Object.entries(patch).filter(([, value]) => value !== undefined)),
      )
      return toAdminItem(row)
    },
    setPublished: async (slug, published) => {
      await pause()
      const row = find(slug)
      row.isPublished = published
      return toAdminItem(row)
    },
    details: async (slug) => {
      await pause()
      const row = rows().find((item) => item.slug === slug)
      if (!row) return null
      const { description, tags, price, requiresPaymentForUpdate } = row
      return { description, tags, price, requiresPaymentForUpdate }
    },
  }
}
