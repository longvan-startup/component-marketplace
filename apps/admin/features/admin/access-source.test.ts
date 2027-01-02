import { describe, expect, test } from 'bun:test'
import { createHttpAccessSource } from './access-source'
import { AdminRequestError } from './admin-source'

function sourceAnswering(response: () => Response) {
  const calls: { url: string; method?: string; body?: unknown }[] = []
  const fetchImpl = (async (url: string, init?: RequestInit) => {
    calls.push({ url, method: init?.method, body: init?.body })
    return response()
  }) as unknown as typeof fetch
  return { calls, source: createHttpAccessSource({ fetchImpl, publicApiUrl: 'http://api.test' }) }
}

describe('admin access source', () => {
  test('sends a role change and accepts the empty answer of a revoke', async () => {
    const role = sourceAnswering(() => Response.json({}))
    await role.source.setRole('u1', { role: 'admin', reason: 'new mod' })
    expect(role.calls[0]).toMatchObject({
      url: 'http://api.test/admin/users/u1/role',
      method: 'PATCH',
      body: JSON.stringify({ role: 'admin', reason: 'new mod' }),
    })

    const revoke = sourceAnswering(() => new Response(null, { status: 204 }))
    await revoke.source.revokePro('u1', 'gift over')
    expect(revoke.calls[0]?.url).toBe('http://api.test/admin/users/u1/pro/revoke')
  })

  test('keeps the code of a refused change', async () => {
    const { source } = sourceAnswering(() =>
      Response.json({ code: 'ALREADY_PRO', message: 'no' }, { status: 409 }),
    )
    const error = await source.grantPro('u1', { interval: 'month', reason: 'gift' }).catch((e) => e)
    expect(error).toBeInstanceOf(AdminRequestError)
    expect((error as AdminRequestError).code).toBe('ALREADY_PRO')
  })
})
