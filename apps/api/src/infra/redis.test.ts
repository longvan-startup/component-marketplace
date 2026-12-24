import { afterAll, describe, expect, test } from 'bun:test'
import { createRedisHandle, isValidRedisUrl } from './redis'

const TEST_REDIS_URL = process.env.TEST_REDIS_URL
const describeRedis = TEST_REDIS_URL ? describe : describe.skip

describe('redis helper (unit)', () => {
  test('validates redis:// and rediss:// schemes only', () => {
    expect(isValidRedisUrl('redis://127.0.0.1:6379')).toBe(true)
    expect(isValidRedisUrl('rediss://user:pass@host:6380')).toBe(true)
    expect(isValidRedisUrl('http://127.0.0.1:6379')).toBe(false)
    expect(isValidRedisUrl('redis://')).toBe(false)
  })

  test('throws without echoing invalid URL content', () => {
    const secret = 'super-secret-value'
    expect(() => createRedisHandle(`http://${secret}@bad-host`)).toThrow(
      'REDIS_URL must be a valid redis:// or rediss:// URL',
    )
  })

  test('close() is safe when lazy connection was never opened', async () => {
    const handle = createRedisHandle('redis://127.0.0.1:6399')
    await handle.close()
  })
})

describeRedis('redis integration (requires TEST_REDIS_URL)', () => {
  const handle = TEST_REDIS_URL ? createRedisHandle(TEST_REDIS_URL) : undefined
  const key = `cmp:test:${Date.now()}`

  afterAll(async () => {
    if (handle) {
      await handle.del(key).catch(() => {})
      await handle.close()
    }
  })

  test('pings, writes with TTL, reads, and deletes keys against real Redis', async () => {
    if (!handle) return
    expect(await handle.ping()).toBe(true)
    await handle.set(key, 'ok', 60)
    expect(await handle.get(key)).toBe('ok')
    await handle.del(key)
    expect(await handle.get(key)).toBeNull()

    const rlKey = `${key}:rl`
    const first = await handle.incrWithExpiry(rlKey, 30)
    const second = await handle.incrWithExpiry(rlKey, 30)
    expect(first.count).toBe(1)
    expect(second.count).toBe(2)
    expect(second.ttlSeconds).toBeGreaterThan(0)
    await handle.del(rlKey)
  })
})
