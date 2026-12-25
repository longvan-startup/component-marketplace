import { describe, expect, test } from 'bun:test'

import { ApiClientError } from '../http/api-client'
import { createDemoAuthSource, createHttpAuthSource } from './auth-source'

const USER = { id: 'u1', email: 'dev@luva.ui', name: 'Dev', emailVerified: true, role: 'user' }

function source(status: number, body: unknown, calls: { url: string; body: unknown }[] = []) {
  const fetchImpl = (async (url: string, init: RequestInit) => {
    calls.push({ url, body: init.body ? JSON.parse(String(init.body)) : undefined })
    return new Response(JSON.stringify(body), { status })
  }) as unknown as typeof fetch
  return createHttpAuthSource({ baseUrl: 'https://api.test', fetchImpl }, 'https://web.test')
}

describe('http auth source', () => {
  test('sign-in resolves the user', async () => {
    const auth = source(200, { redirect: false, token: 't', user: USER })
    expect((await auth.signIn('dev@luva.ui', 'password1')).name).toBe('Dev')
  })

  test('a refused sign-in keeps the Better Auth code', async () => {
    const failed = source(403, { code: 'EMAIL_NOT_VERIFIED' }).signIn('dev@luva.ui', 'password1')
    const error = await failed.catch((caught: unknown) => caught)
    expect((error as ApiClientError).code).toBe('EMAIL_NOT_VERIFIED')
  })

  test('nobody signed in reads as null', async () => {
    expect(await source(200, null).getSession()).toBeNull()
  })

  test('a provider sign-in goes through the API page and ends in the app', async () => {
    const calls: { url: string; body: unknown }[] = []
    const auth = source(200, { url: 'https://github.com/x?a=1&state=s', redirect: false }, calls)
    const page = new URL(await auth.signInSocial('github', 'luva://signed-in'))
    expect(page.origin + page.pathname).toBe('https://api.test/api/auth/expo-authorization-proxy')
    expect(page.searchParams.get('authorizationURL')).toBe('https://github.com/x?a=1&state=s')
    expect(calls[0]?.body).toMatchObject({
      callbackURL: 'luva://signed-in',
      errorCallbackURL: 'luva://signed-in',
    })
  })

  test('email links always point at the website', async () => {
    const calls: { url: string; body: unknown }[] = []
    const auth = source(200, { status: true, message: 'ok' }, calls)
    await auth.requestPasswordReset('dev@luva.ui')
    expect(calls[0]?.body).toEqual({
      email: 'dev@luva.ui',
      redirectTo: 'https://web.test/reset-password',
    })
  })
})

test('the demo source keeps its user until sign-out', async () => {
  const auth = createDemoAuthSource()
  await auth.signIn('a@b.co', 'password1')
  await auth.updateUser({ name: 'New' })
  expect((await auth.getSession())?.name).toBe('New')
  await auth.signOut()
  expect(await auth.getSession()).toBeNull()
  expect(auth.signIn('a@b.co', 'wrong')).rejects.toBeInstanceOf(ApiClientError)
})
