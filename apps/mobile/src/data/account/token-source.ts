/**
 * Personal access tokens: list, create, revoke. The plain token comes back once,
 * on create, and is never stored: the screen shows it and drops it.
 */
import {
  type CreatePatRequest,
  type CreatePatResponse,
  createPatResponseSchema,
  listPatsResponseSchema,
  type PatItem,
  revokePatResponseSchema,
} from '@marketplace/shared'

import { type ApiOptions, apiGet, apiMutate } from '../http/api-client'

export interface TokenSource {
  list(): Promise<PatItem[]>
  create(input: CreatePatRequest): Promise<CreatePatResponse>
  revoke(id: string): Promise<PatItem>
}

export function createHttpTokenSource(options: ApiOptions): TokenSource {
  return {
    list: async () => listPatsResponseSchema.parse(await apiGet('/me/tokens', options)).items,
    create: async (input) =>
      createPatResponseSchema.parse(await apiMutate('/me/tokens', input, options)),
    revoke: async (id) => {
      const path = `/me/tokens/${encodeURIComponent(id)}`
      const reply = await apiMutate(path, undefined, { ...options, method: 'DELETE' })
      return revokePatResponseSchema.parse(reply).item
    },
  }
}

const DAY_MS = 86_400_000

/** Keeps tokens in memory while the app is developed without an API. */
export function createDemoTokenSource(now: () => Date = () => new Date()): TokenSource {
  const items: PatItem[] = []
  return {
    list: async () => items.map((item) => ({ ...item })),
    create: async (input) => {
      const created = now()
      const serial = String(items.length + 1).padStart(12, '0')
      const token = `cmp_pat_demo_${serial}`
      const item: PatItem = {
        id: `00000000-0000-4000-8000-${serial}`,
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

/** What a token is right now, from its dates. A revoked token stays revoked. */
export function tokenState(item: PatItem, now: Date): 'active' | 'revoked' | 'expired' {
  if (item.revokedAt) return 'revoked'
  if (item.expiresAt && new Date(item.expiresAt).getTime() <= now.getTime()) return 'expired'
  return 'active'
}
