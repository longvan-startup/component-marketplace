import { afterAll, describe, expect, test } from 'bun:test'
import { createServer, type Server, type Socket } from 'node:net'
import { createRedisHandle, isValidRedisUrl, redisRetryDelay } from './redis'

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

  test('redisRetryDelay never stops retrying and caps backoff at 5s', () => {
    expect(redisRetryDelay(1)).toBe(200)
    expect(redisRetryDelay(3)).toBe(600)
    expect(redisRetryDelay(10)).toBe(2_000)
    expect(redisRetryDelay(100)).toBe(5_000)
  })

  test('reconnects after Redis restarts beyond the previous 3-attempt limit', async () => {
    const sockets = new Set<Socket>()
    const startMockRedis = (port: number) =>
      new Promise<Server>((resolve) => {
        const server = createServer((socket) => {
          sockets.add(socket)
          socket.on('close', () => sockets.delete(socket))
          let buffer = ''
          socket.on('data', (chunk) => {
            buffer += chunk.toString('utf8')
            // Parse pipelined RESP arrays so every command receives its own reply.
            while (buffer.length > 0) {
              const lines = buffer.split('\r\n')
              if (!lines[0]?.startsWith('*')) {
                buffer = ''
                return
              }
              const argCount = Number(lines[0].slice(1))
              const neededLines = 1 + argCount * 2
              if (lines.length < neededLines + 1) return
              const cmd = (lines[2] ?? '').toUpperCase()
              const consumed = `${lines.slice(0, neededLines).join('\r\n')}\r\n`
              buffer = buffer.slice(consumed.length)
              if (cmd === 'INFO') {
                socket.write('$0\r\n\r\n')
              } else if (cmd === 'PING') {
                socket.write('+PONG\r\n')
              } else if (cmd === 'GET') {
                socket.write('$2\r\nok\r\n')
              } else {
                socket.write('+OK\r\n')
              }
            }
          })
        })
        server.listen(port, '127.0.0.1', () => resolve(server))
      })

    const stopMockRedis = (server: Server) =>
      new Promise<void>((resolve) => {
        for (const s of sockets) s.destroy()
        server.close(() => resolve())
      })

    let server = await startMockRedis(0)
    const port = (server.address() as { port: number }).port
    const handle = createRedisHandle(`redis://127.0.0.1:${port}`)

    try {
      expect(await handle.get('k')).toBe('ok')
      await stopMockRedis(server)

      // Wait past the old 3-retry (~1.2s) cutoff while Redis is down.
      await new Promise((r) => setTimeout(r, 1_500))
      await expect(handle.get('k')).rejects.toThrow()

      server = await startMockRedis(port)
      let recovered = false
      for (let i = 0; i < 20; i += 1) {
        try {
          if ((await handle.get('k')) === 'ok') {
            recovered = true
            break
          }
        } catch {
          // Still reconnecting with backoff.
        }
        await new Promise((r) => setTimeout(r, 200))
      }
      expect(recovered).toBe(true)
    } finally {
      await handle.close()
      await stopMockRedis(server)
    }
  }, 15_000)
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
