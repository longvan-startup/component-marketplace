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
  close: () => Promise<void>
}

export function isValidRedisUrl(url: string): boolean {
  return /^rediss?:\/\/.+/.test(url)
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
    retryStrategy: (attempt) => (attempt <= 3 ? Math.min(attempt * 200, 1_000) : null),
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
