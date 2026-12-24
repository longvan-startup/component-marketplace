/**
 * The user's plan: read it, start the mock Pro checkout, cancel it. Same calls
 * as the web. Nothing here charges money or sets a price.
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

import { ApiClientError, type ApiOptions, apiGet, apiMutate } from '../http/api-client'

export interface MembershipSource {
  get(): Promise<Membership>
  checkout(interval?: MembershipBillingInterval): Promise<CheckoutResponse>
  cancel(): Promise<CancelResponse>
}

/** What went wrong with a plan action, in the cases the screen words differently. */
export type MembershipActionError =
  'unauthenticated' | 'checkout-closed' | 'plan-conflict' | 'no-subscription' | 'failed'

export function membershipActionError(error: unknown): MembershipActionError {
  if (error instanceof ApiClientError) {
    if (error.status === 401) return 'unauthenticated'
    if (error.status === 403 && error.code === 'MOCK_CHECKOUT_DISABLED') return 'checkout-closed'
    if (error.status === 409) return 'plan-conflict'
    if (error.status === 404) return 'no-subscription'
  }
  return 'failed'
}

export function createHttpMembershipSource(options: ApiOptions): MembershipSource {
  return {
    get: async () => membershipSchema.parse(await apiGet('/me/membership', options)),
    checkout: async (interval = 'month') => {
      const body = { plan: 'pro', interval, provider: 'mock' }
      return checkoutResponseSchema.parse(await apiMutate('/membership/checkout', body, options))
    },
    cancel: async () =>
      cancelResponseSchema.parse(await apiMutate('/membership/cancel', {}, options)),
  }
}

const DAY_MS = 86_400_000

/** Keeps the plan in memory while the app is developed without an API. */
export function createDemoMembershipSource(now: () => Date = () => new Date()): MembershipSource {
  let current: Membership = { plan: 'free' }
  return {
    get: async () => ({ ...current }),
    checkout: async (interval = 'month') => {
      const days = interval === 'year' ? 365 : 30
      const currentPeriodEnd = new Date(now().getTime() + days * DAY_MS).toISOString()
      current = { plan: 'pro', status: 'active', currentPeriodEnd, provider: 'mock' }
      return { status: 'active', currentPeriodEnd }
    },
    cancel: async () => {
      const end = current.currentPeriodEnd
      if (current.plan !== 'pro' || !end) {
        throw new ApiClientError('/membership/cancel', 404, 'No active subscription', 'NOT_FOUND')
      }
      current = { ...current, status: 'canceled' }
      return { status: 'canceled', currentPeriodEnd: end }
    },
  }
}

/** Whether a plan still grants Pro rights, and whether it ends on its own. */
export function proState(membership: Membership): 'free' | 'active' | 'canceled' {
  if (membership.plan !== 'pro') return 'free'
  return membership.status === 'canceled' ? 'canceled' : 'active'
}
