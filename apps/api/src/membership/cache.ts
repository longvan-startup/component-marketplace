/**
 * Short-TTL in-memory membership snapshot cache (issue #322).
 *
 * Scoped per DatabaseHandle via WeakMap so tests and multiple handles never
 * share state and entries are GC'd with their handle. Note: in-memory cache is
 * per-process/container — cross-instance consistency relies on the short TTL
 * (60s for pro, 15s for free) plus immediate invalidation after mutations on
 * the same instance.
 */

export interface MembershipSnapshot {
  plan: 'free' | 'pro'
  status?: string
  currentPeriodEnd?: string
  provider?: string
}

interface CacheEntry {
  value: MembershipSnapshot
  expiresAtMs: number
}

export const MEMBERSHIP_CACHE_TTL_MS = {
  pro: 60_000,
  free: 15_000,
} as const

export const MEMBERSHIP_CACHE_MAX_ENTRIES = 1_000

const caches = new WeakMap<object, Map<string, CacheEntry>>()

function getOrCreateStore(scope: object): Map<string, CacheEntry> {
  let store = caches.get(scope)
  if (!store) {
    store = new Map<string, CacheEntry>()
    caches.set(scope, store)
  }
  return store
}

export function getCachedMembership(
  scope: object,
  userId: string,
  now: Date,
): MembershipSnapshot | null {
  const store = caches.get(scope)
  if (!store) return null

  const entry = store.get(userId)
  if (!entry) return null

  const nowMs = now.getTime()
  if (entry.expiresAtMs <= nowMs) {
    store.delete(userId)
    return null
  }

  // Never serve a cached pro entitlement once its billing period has elapsed.
  if (
    entry.value.plan === 'pro' &&
    entry.value.currentPeriodEnd !== undefined &&
    Date.parse(entry.value.currentPeriodEnd) <= nowMs
  ) {
    store.delete(userId)
    return null
  }

  return entry.value
}

export function setCachedMembership(
  scope: object,
  userId: string,
  value: MembershipSnapshot,
  now: Date,
  options?: { maxEntries?: number },
): void {
  const store = getOrCreateStore(scope)
  const maxEntries = options?.maxEntries ?? MEMBERSHIP_CACHE_MAX_ENTRIES
  const ttlMs = value.plan === 'pro' ? MEMBERSHIP_CACHE_TTL_MS.pro : MEMBERSHIP_CACHE_TTL_MS.free

  if (store.has(userId)) {
    store.delete(userId)
  } else if (store.size >= maxEntries) {
    const oldestKey = store.keys().next().value
    if (oldestKey !== undefined) store.delete(oldestKey)
  }

  store.set(userId, {
    value,
    expiresAtMs: now.getTime() + ttlMs,
  })
}

export function invalidateMembershipCache(scope: object, userId: string): void {
  caches.get(scope)?.delete(userId)
}

export const REDIS_MEMBERSHIP_PREFIX = 'cmp:membership:'

/** Drops what both caches hold for a user, so the next read comes from the database. */
export async function forgetMembership(
  scope: object,
  userId: string,
  redis?: { del: (key: string) => Promise<unknown> },
): Promise<void> {
  invalidateMembershipCache(scope, userId)
  try {
    await redis?.del(`${REDIS_MEMBERSHIP_PREFIX}${userId}`)
  } catch {
    // Best-effort cache invalidation.
  }
}
