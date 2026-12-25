import { describe, expect, test } from 'bun:test'

import { ApiClientError, apiGet, apiMutate } from './api-client'

const reply = (status: number, body: unknown, seen?: (url: string, init: RequestInit) => void) =>
  (async (url: string, init: RequestInit) => {
    seen?.(url, init)
    return new Response(JSON.stringify(body), { status })
  }) as unknown as typeof fetch

describe('api client', () => {
  test('a write sends the cookie, its origin and a JSON body', async () => {
    let call: { url: string; init: RequestInit } | undefined
    const fetchImpl = reply(200, { ok: true }, (url, init) => {
      call = { url, init }
    })
    await apiMutate('/x', { a: 1 }, { baseUrl: 'https://api.test/', fetchImpl })
    expect(call?.url).toBe('https://api.test/x')
    expect(call?.init.credentials).toBe('include')
    expect(call?.init.headers).toMatchObject({ origin: 'https://api.test' })
    expect(call?.init.body).toBe('{"a":1}')
  })

  test('reads the error code from both reply shapes', async () => {
    for (const body of [{ code: 'NOPE' }, { error: { code: 'NOPE' } }]) {
      const failed = apiGet('/x', { baseUrl: 'https://api.test', fetchImpl: reply(403, body) })
      const error = await failed.catch((caught: unknown) => caught)
      expect(error).toBeInstanceOf(ApiClientError)
      expect((error as ApiClientError).status).toBe(403)
      expect((error as ApiClientError).code).toBe('NOPE')
    }
  })

  test('a network failure has status 0', async () => {
    const fetchImpl = (async () => {
      throw new Error('offline')
    }) as unknown as typeof fetch
    const error = await apiGet('/x', { baseUrl: 'https://api.test', fetchImpl }).catch(
      (caught: unknown) => caught,
    )
    expect((error as ApiClientError).status).toBe(0)
  })
})
