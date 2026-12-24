/**
 * apps/api/src/infra/redis.ts — optional Redis client wrapper (ioredis).
 *
 * Works uniformly on both Bun (Docker/VM) and Node.js (Vercel). Connections are
 * lazy and never block startup or hang HTTP requests when Redis is unreachable.
 */

import Redis from 'ioredis'

export interface RedisHandle {
  ping: () => Promise<boolean>
  get: (key: string) => Promise<string | null>
  set: (key: string, value: string, ttlSeconds?: number) => Promise<void>
  del: (key: string) => Promise<void>
  incrWithExpiry: (
    key: string,
    windowSeconds: number,
  ) => Promise<{ count: number; ttlSeconds: number }>
  close: () => Promise<void>
}

const INCR_WITH_EXPIRY_LUA = `
local current = redis.call('INCR', KEYS[1])
if current == 1 then
  redis.call('EXPIRE', KEYS[1], ARGV[1])
end
local ttl = redis.call('TTL', KEYS[1])
if ttl < 0 then
  redis.call('EXPIRE', KEYS[1], ARGV[1])
  ttl = tonumber(ARGV[1])
end
return { current, ttl }
`

export function isValidRedisUrl(url: string): boolean {
  return /^rediss?:\/\/.+/.test(url)
}

/** Always returns a bounded backoff delay so ioredis never permanently closes after transient outages. */
export function redisRetryDelay(attempt: number): number {
  return Math.min(Math.max(1, attempt) * 200, 5_000)
}

export function createRedisHandle(url: string): RedisHandle {
  if (!isValidRedisUrl(url)) {
    throw new Error('REDIS_URL must be a valid redis:// or rediss:// URL')
  }

  const client = new Redis(url, {
    lazyConnect: true,
    enableOfflineQueue: false,
    maxRetriesPerRequest: 2,
    connectTimeout: 3_000,
    retryStrategy: redisRetryDelay,
  })

  // Prevent unhandled 'error' events from crashing the process when Redis is down.
  client.on('error', () => {
    // Callers handle command failures gracefully; never log raw URLs/credentials.
  })

  const ensureConnected = async (): Promise<void> => {
    if (client.status === 'wait') {
      await client.connect()
    }
  }

  return {
    ping: async () => {
      try {
        await ensureConnected()
        return (await client.ping()) === 'PONG'
      } catch {
        return false
      }
    },
    get: async (key: string) => {
      await ensureConnected()
      return client.get(key)
    },
    set: async (key: string, value: string, ttlSeconds?: number) => {
      await ensureConnected()
      if (ttlSeconds !== undefined && ttlSeconds > 0) {
        await client.set(key, value, 'EX', Math.ceil(ttlSeconds))
      } else {
        await client.set(key, value)
      }
    },
    del: async (key: string) => {
      await ensureConnected()
      await client.del(key)
    },
    incrWithExpiry: async (key: string, windowSeconds: number) => {
      await ensureConnected()
      const ttlArg = Math.max(1, Math.ceil(windowSeconds))
      const res = (await client.eval(INCR_WITH_EXPIRY_LUA, 1, key, ttlArg)) as [number, number]
      return { count: Number(res[0]), ttlSeconds: Math.max(1, Number(res[1])) }
    },
    close: async () => {
      if (client.status === 'wait' || client.status === 'end') {
        client.disconnect()
        return
      }
      await client.quit().catch(() => {
        client.disconnect()
      })
    },
  }
}
