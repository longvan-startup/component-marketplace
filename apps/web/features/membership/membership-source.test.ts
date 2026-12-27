import { expect, test } from 'bun:test'
import { ApiClientError } from '@marketplace/web-kit/lib/api-client'
import {
  createHttpMembershipSource,
  createMockMembershipSource,
  membershipActionError,
  proState,
} from './membership-source'

const http = (handler: (url: string, init: RequestInit) => Response) =>
  createHttpMembershipSource({
    publicApiUrl: 'https://api.luva.test',
    fetchImpl: async (input, init) => handler(String(input), init as RequestInit),
  })

test('get reads /me/membership with the session cookie', async () => {
  let seen: { url: string; credentials?: RequestCredentials } | undefined
  const membership = await http((url, init) => {
    seen = { url, credentials: init.credentials }
    return Response.json({
      plan: 'pro',
      status: 'active',
      currentPeriodEnd: '2027-01-06T13:35:32.606Z',
      provider: 'mock',
    })
  }).get()

  expect(seen).toEqual({ url: 'https://api.luva.test/me/membership', credentials: 'include' })
  expect(membership.plan).toBe('pro')
})

test('checkout posts the mock Pro plan and interval', async () => {
  let seen: { url: string; body: unknown } | undefined
  const result = await http((url, init) => {
    seen = { url, body: JSON.parse(String(init.body)) }
    return Response.json({ status: 'active', currentPeriodEnd: '2027-01-06T13:35:32.606Z' })
  }).checkout('year')

  expect(seen?.url).toBe('https://api.luva.test/membership/checkout')
  expect(seen?.body).toEqual({ plan: 'pro', interval: 'year', provider: 'mock' })
  expect(result.status).toBe('active')
})

test('cancel posts to /membership/cancel', async () => {
  let url = ''
  const result = await http((requested) => {
    url = requested
    return Response.json({ status: 'canceled', currentPeriodEnd: '2027-01-06T13:35:32.606Z' })
  }).cancel()

  expect(url).toBe('https://api.luva.test/membership/cancel')
  expect(result.status).toBe('canceled')
})

test('API failures map to the cases the screen words differently', async () => {
  const failure = (status: number, code?: string) =>
    http(() => Response.json(code ? { code, message: 'x' } : {}, { status }))
      .checkout()
      .catch((reason) => reason)

  expect(membershipActionError(await failure(401))).toBe('unauthenticated')
  expect(membershipActionError(await failure(403, 'MOCK_CHECKOUT_DISABLED'))).toBe(
    'checkout-closed',
  )
  expect(membershipActionError(await failure(403, 'OTHER'))).toBe('failed')
  expect(membershipActionError(await failure(409, 'INTERVAL_CHANGE_NOT_ALLOWED'))).toBe(
    'plan-conflict',
  )
  expect(membershipActionError(await failure(404, 'NOT_FOUND'))).toBe('no-subscription')
  expect(membershipActionError(await failure(500))).toBe('failed')
  expect(membershipActionError(new TypeError('offline'))).toBe('failed')
})

test('the mock source starts Free, goes Pro on checkout and keeps rights after cancel', async () => {
  const clock = new Date('2026-12-07T00:00:00.000Z')
  const source = createMockMembershipSource(() => clock)

  expect(proState(await source.get())).toBe('free')
  await expect(source.cancel()).rejects.toBeInstanceOf(ApiClientError)

  await source.checkout('month')
  const pro = await source.get()
  expect(proState(pro)).toBe('active')
  expect(pro.currentPeriodEnd).toBe('2027-01-06T00:00:00.000Z')

  await source.cancel()
  const canceled = await source.get()
  expect(proState(canceled)).toBe('canceled')
  expect(canceled.plan).toBe('pro')
  expect(canceled.currentPeriodEnd).toBe('2027-01-06T00:00:00.000Z')
})

test('a yearly mock checkout lasts 365 days', async () => {
  const source = createMockMembershipSource(() => new Date('2026-12-07T00:00:00.000Z'))
  const result = await source.checkout('year')
  expect(result.currentPeriodEnd).toBe('2027-12-07T00:00:00.000Z')
})
