/**
 * Mock admin source for `API_MODE=mock`: the catalog fixtures plus a few
 * drafts, kept in memory for the life of the page so a create, an edit or a
 * publish shows up everywhere until reload. Calls take a short pause, like
 * the network would, so loading states can be seen.
 */
import {
  type AdminInstallStatsRange,
  type AdminInstallStatsResponse,
  type AdminStatsResponse,
  adminComponentsListRequestSchema,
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

function buildMockInstallStats(range: AdminInstallStatsRange): AdminInstallStatsResponse {
  const granularity = range === 'today' || range === 'yesterday' ? 'hour' : 'day'
  const points = granularity === 'hour' ? 24 : range === '7d' ? 7 : 30
  const stepMs = granularity === 'hour' ? 3_600_000 : 86_400_000
  const now = new Date()
  const endUtc =
    granularity === 'hour'
      ? Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), now.getUTCHours())
      : Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  const startUtc = endUtc - (points - 1) * stepMs

  const series = Array.from({ length: points }, (_, index) => ({
    bucket: new Date(startUtc + index * stepMs).toISOString(),
    count: (index * 3) % 7,
  }))
  const total = series.reduce((sum, point) => sum + point.count, 0)
  const shadcn = Math.round(total * 0.6)
  const byComponent = rows()
    .slice(0, 5)
    .map((row, index) => ({
      slug: row.slug,
      name: row.name,
      installs: Math.max(0, Math.round(total / (index + 2))),
    }))

  return {
    range,
    granularity,
    timezone: 'UTC',
    total,
    bySource: { registry: total - shadcn, shadcn },
    series,
    byComponent,
    installers: { thisMonth: 18, lastMonth: 11 },
  }
}

export function createMockAdminSource(): AdminSource {
  return {
    list: async (query = {}) => {
      await pause()
      const parsed = adminComponentsListRequestSchema.parse(query)
      const needle = parsed.q?.trim().toLowerCase() ?? ''
      const filtered = rows().filter((item) => {
        if (parsed.published !== undefined && item.isPublished !== parsed.published) return false
        if (parsed.category && item.category !== parsed.category) return false
        if (parsed.accessTier && (item.accessTier ?? 'free') !== parsed.accessTier) return false
        if (!needle) return true
        return (
          item.name.toLowerCase().includes(needle) ||
          item.slug.toLowerCase().includes(needle) ||
          item.description.toLowerCase().includes(needle)
        )
      })
      const sorted = [...filtered].sort((a, b) => {
        if (parsed.sort === 'name') {
          return a.name.localeCompare(b.name) || a.slug.localeCompare(b.slug)
        }
        if (parsed.sort === 'popular') {
          return (b.installCount ?? 0) - (a.installCount ?? 0) || a.slug.localeCompare(b.slug)
        }
        return 0
      })
      const start = (parsed.page - 1) * parsed.pageSize
      return {
        items: sorted.slice(start, start + parsed.pageSize).map(toAdminItem),
        page: parsed.page,
        pageSize: parsed.pageSize,
        total: sorted.length,
      }
    },
    listAll: async () => {
      await pause()
      return rows().map(toAdminItem)
    },
    stats: async () => {
      await pause()
      return buildMockStats()
    },
    installStats: async (range = '7d') => {
      await pause()
      return buildMockInstallStats(range)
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
        price: input.price ?? null,
        requiresPaymentForUpdate: input.requiresPaymentForUpdate ?? false,
        accessTier: input.accessTier,
      }
      rows().unshift(row)
      return toAdminItem(row)
    },
    update: async (slug, patch) => {
      await pause()
      const row = find(slug)
      const nextDeprecated = patch.isDeprecated ?? row.isDeprecated ?? false
      if (!nextDeprecated && patch.deprecationMessage != null) {
        throw new AdminRequestError(
          422,
          'Deprecation message requires isDeprecated to be true',
          'VALIDATION_BODY',
        )
      }
      const nextMessage = nextDeprecated
        ? Object.hasOwn(patch, 'deprecationMessage')
          ? (patch.deprecationMessage ?? null)
          : (row.deprecationMessage ?? null)
        : null
      Object.assign(
        row,
        Object.fromEntries(Object.entries(patch).filter(([, value]) => value !== undefined)),
        { isDeprecated: nextDeprecated, deprecationMessage: nextMessage },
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
      const { description, tags, isDeprecated, deprecationMessage } = row
      return {
        description,
        tags,
        isDeprecated: isDeprecated ?? false,
        deprecationMessage: isDeprecated ? (deprecationMessage ?? null) : null,
      }
    },
  }
}
