/**
 * Personal access token data layer: the only module that knows how the token
 * calls reach the backend. Same mock / HTTP split as `features/auth`.
 *
 * The API lists, creates and revokes tokens for the signed-in user
 * (`/me/tokens`). The plain token comes back once, on create, and is never
 * stored here: the caller shows it and drops it.
 */
import {
  type CreatePatRequest,
  type CreatePatResponse,
  createPatResponseSchema,
  listPatsResponseSchema,
  type PatItem,
  revokePatResponseSchema,
} from '@marketplace/shared'
import { apiFetchJson, apiMutateJson } from '@marketplace/web-kit/lib/api-client'
import type { ApiMode } from '@marketplace/web-kit/session/auth-source'

export interface TokenSource {
  list(): Promise<PatItem[]>
  create(input: CreatePatRequest): Promise<CreatePatResponse>
  revoke(id: string): Promise<PatItem>
}

interface HttpDeps {
  fetchImpl?: typeof fetch
  publicApiUrl?: string
}

const DAY_MS = 86_400_000

/** Keeps tokens in memory so the page works without an API. Gone on reload. */
export function createMockTokenSource(now: () => Date = () => new Date()): TokenSource {
  const items: PatItem[] = []
  return {
    list: async () => items.map((item) => ({ ...item })),
    create: async (input) => {
      const created = now()
      const id = crypto.randomUUID()
      const token = `cmp_pat_mock_${id.replaceAll('-', '')}`
      const item: PatItem = {
        id,
        name: input.name,
        tokenPrefix: token.slice(0, 16),
        expiresAt: input.expiresInDays
          ? new Date(created.getTime() + input.expiresInDays * DAY_MS).toISOString()
          : null,
        lastUsedAt: null,
        revokedAt: null,
        createdAt: created.toISOString(),
      }
      items.unshift(item)
      return { item: { ...item }, token }
    },
    revoke: async (id) => {
      const item = items.find((entry) => entry.id === id)
      if (!item) throw new Error('Token not found')
      item.revokedAt = item.revokedAt ?? now().toISOString()
      return { ...item }
    },
  }
}

export function createHttpTokenSource(deps: HttpDeps = {}): TokenSource {
  const options = { runtime: 'browser', credentials: 'include', ...deps } as const
  return {
    list: async () =>
      listPatsResponseSchema.parse(await apiFetchJson<unknown>('/me/tokens', options)).items,
    create: async (input) =>
      createPatResponseSchema.parse(await apiMutateJson<unknown>('/me/tokens', input, options)),
    revoke: async (id) =>
      revokePatResponseSchema.parse(
        await apiMutateJson<unknown>(`/me/tokens/${encodeURIComponent(id)}`, undefined, {
          ...options,
          method: 'DELETE',
        }),
      ).item,
  }
}

export function getTokenSource(mode: ApiMode, deps: HttpDeps = {}): TokenSource {
  return mode === 'live' ? createHttpTokenSource(deps) : createMockTokenSource()
}

/** What a token is right now, from its dates. A revoked token stays revoked. */
export function tokenState(item: PatItem, now: Date): 'active' | 'revoked' | 'expired' {
  if (item.revokedAt) return 'revoked'
  if (item.expiresAt && new Date(item.expiresAt).getTime() <= now.getTime()) return 'expired'
  return 'active'
}
