/**
 * Membership data layer: the only module that knows how the plan calls reach
 * the backend. Same mock / HTTP split as `features/tokens`.
 *
 * The API reports the plan (`GET /me/membership`), starts a mock Pro checkout
 * (`POST /membership/checkout`, off unless the API turns it on) and cancels it
 * (`POST /membership/cancel`). Nothing here charges money or sets a price.
 */
import {
  type CancelResponse,
  type CheckoutResponse,
  cancelResponseSchema,
  checkoutResponseSchema,
  type Membership,
  type MembershipBillingInterval,
  membershipSchema,
} from '@marketplace/shared'
import { ApiClientError, apiFetchJson, apiMutateJson } from '@marketplace/web-kit/lib/api-client'
import type { ApiMode } from '@marketplace/web-kit/session/auth-source'

export interface MembershipSource {
  get(): Promise<Membership>
  checkout(interval?: MembershipBillingInterval): Promise<CheckoutResponse>
  cancel(): Promise<CancelResponse>
}

interface HttpDeps {
  fetchImpl?: typeof fetch
  publicApiUrl?: string
}

const DAY_MS = 86_400_000

/** What went wrong with a plan action, in the words the screen needs. */
export type MembershipActionError =
  'unauthenticated' | 'checkout-closed' | 'plan-conflict' | 'no-subscription' | 'failed'

/** Maps an API failure to one of the cases the screen words differently. */
export function membershipActionError(error: unknown): MembershipActionError {
  if (error instanceof ApiClientError) {
    if (error.status === 401) return 'unauthenticated'
    if (error.status === 403 && error.code === 'MOCK_CHECKOUT_DISABLED') return 'checkout-closed'
    if (error.status === 409) return 'plan-conflict'
    if (error.status === 404) return 'no-subscription'
  }
  return 'failed'
}

/**
 * Keeps the plan in memory so the screens work without an API. One state is
 * shared by every screen, so a plan started on the pricing page shows on the
 * account page. Gone on reload.
 */
export function createMockMembershipSource(now: () => Date = () => new Date()): MembershipSource {
  let current: Membership = { plan: 'free' }
  return {
    get: async () => ({ ...current }),
    checkout: async (interval = 'month') => {
      const end = new Date(now().getTime() + (interval === 'year' ? 365 : 30) * DAY_MS)
      current = {
        plan: 'pro',
        status: 'active',
        currentPeriodEnd: end.toISOString(),
        provider: 'mock',
      }
      return { status: 'active', currentPeriodEnd: end.toISOString() }
    },
    cancel: async () => {
      if (current.plan !== 'pro' || !current.currentPeriodEnd) {
        throw new ApiClientError('/membership/cancel', 404, 'No active subscription', 'NOT_FOUND')
      }
      current = { ...current, status: 'canceled' }
      return { status: 'canceled', currentPeriodEnd: current.currentPeriodEnd as string }
    },
  }
}

export function createHttpMembershipSource(deps: HttpDeps = {}): MembershipSource {
  const options = { runtime: 'browser', credentials: 'include', ...deps } as const
  return {
    get: async () => membershipSchema.parse(await apiFetchJson<unknown>('/me/membership', options)),
    checkout: async (interval = 'month') =>
      checkoutResponseSchema.parse(
        await apiMutateJson<unknown>(
          '/membership/checkout',
          { plan: 'pro', interval, provider: 'mock' },
          options,
        ),
      ),
    cancel: async () =>
      cancelResponseSchema.parse(await apiMutateJson<unknown>('/membership/cancel', {}, options)),
  }
}

const mockSource = createMockMembershipSource()

export function getMembershipSource(mode: ApiMode, deps: HttpDeps = {}): MembershipSource {
  return mode === 'live' ? createHttpMembershipSource(deps) : mockSource
}

/** Whether a plan still grants Pro rights, and whether it ends on its own. */
export function proState(membership: Membership): 'free' | 'active' | 'canceled' {
  if (membership.plan !== 'pro') return 'free'
  return membership.status === 'canceled' ? 'canceled' : 'active'
}
