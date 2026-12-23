import { describe, expect, test } from 'bun:test'
import {
  getCachedMembership,
  invalidateMembershipCache,
  MEMBERSHIP_CACHE_TTL_MS,
  type MembershipSnapshot,
  setCachedMembership,
} from './cache'

const proSnapshot: MembershipSnapshot = {
  plan: 'pro',
  status: 'active',
  currentPeriodEnd: '2027-01-23T00:00:00.000Z',
  provider: 'mock',
}

describe('membership cache', () => {
  test('returns null on miss and returns cached snapshot on hit', () => {
    const scope = {}
    const now = new Date('2026-12-23T00:00:00.000Z')
    expect(getCachedMembership(scope, 'user-1', now)).toBeNull()

    setCachedMembership(scope, 'user-1', proSnapshot, now)
    expect(getCachedMembership(scope, 'user-1', new Date(now.getTime() + 1_000))).toEqual(
      proSnapshot,
    )
  })

  test('uses 60s TTL for pro and 15s TTL for free', () => {
    const scope = {}
    const now = new Date('2026-12-23T00:00:00.000Z')
    setCachedMembership(scope, 'pro-user', proSnapshot, now)
    setCachedMembership(scope, 'free-user', { plan: 'free' }, now)

    expect(
      getCachedMembership(
        scope,
        'free-user',
        new Date(now.getTime() + MEMBERSHIP_CACHE_TTL_MS.free - 1),
      ),
    ).toEqual({ plan: 'free' })
    expect(
      getCachedMembership(
        scope,
        'free-user',
        new Date(now.getTime() + MEMBERSHIP_CACHE_TTL_MS.free),
      ),
    ).toBeNull()

    expect(
      getCachedMembership(
        scope,
        'pro-user',
        new Date(now.getTime() + MEMBERSHIP_CACHE_TTL_MS.pro - 1),
      ),
    ).toEqual(proSnapshot)
    expect(
      getCachedMembership(scope, 'pro-user', new Date(now.getTime() + MEMBERSHIP_CACHE_TTL_MS.pro)),
    ).toBeNull()
  })

  test('evicts cached pro entry once currentPeriodEnd has elapsed', () => {
    const scope = {}
    const now = new Date('2026-12-23T00:00:00.000Z')
    const shortEnd = new Date(now.getTime() + 5_000).toISOString()
    setCachedMembership(scope, 'expiring', { ...proSnapshot, currentPeriodEnd: shortEnd }, now)

    expect(getCachedMembership(scope, 'expiring', new Date(now.getTime() + 4_999))).not.toBeNull()
    expect(getCachedMembership(scope, 'expiring', new Date(now.getTime() + 5_000))).toBeNull()
  })

  test('invalidates only the target user', () => {
    const scope = {}
    const now = new Date('2026-12-23T00:00:00.000Z')
    setCachedMembership(scope, 'user-a', proSnapshot, now)
    setCachedMembership(scope, 'user-b', proSnapshot, now)

    invalidateMembershipCache(scope, 'user-a')
    expect(getCachedMembership(scope, 'user-a', now)).toBeNull()
    expect(getCachedMembership(scope, 'user-b', now)).toEqual(proSnapshot)
  })

  test('evicts oldest entry when maxEntries is exceeded', () => {
    const scope = {}
    const now = new Date('2026-12-23T00:00:00.000Z')
    setCachedMembership(scope, 'u1', { plan: 'free' }, now, { maxEntries: 2 })
    setCachedMembership(scope, 'u2', { plan: 'free' }, now, { maxEntries: 2 })
    setCachedMembership(scope, 'u3', { plan: 'free' }, now, { maxEntries: 2 })

    expect(getCachedMembership(scope, 'u1', now)).toBeNull()
    expect(getCachedMembership(scope, 'u2', now)).toEqual({ plan: 'free' })
    expect(getCachedMembership(scope, 'u3', now)).toEqual({ plan: 'free' })
  })

  test('isolates cache across separate scopes', () => {
    const scopeA = {}
    const scopeB = {}
    const now = new Date('2026-12-23T00:00:00.000Z')
    setCachedMembership(scopeA, 'user-1', proSnapshot, now)

    expect(getCachedMembership(scopeA, 'user-1', now)).toEqual(proSnapshot)
    expect(getCachedMembership(scopeB, 'user-1', now)).toBeNull()
  })
})
