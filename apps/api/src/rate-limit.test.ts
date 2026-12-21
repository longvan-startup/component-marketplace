import { describe, expect, test } from 'bun:test'
import { apiErrorSchema } from '@marketplace/shared'
import express from 'express'
import { createRateLimiter } from './rate-limit'

async function withTestServer(
  rateLimiter: express.RequestHandler,
  run: (baseUrl: string) => Promise<void>,
  trustProxy?: number | boolean,
) {
  const app = express()
  if (trustProxy !== undefined) {
    app.set('trust proxy', trustProxy)
  }
  app.use(rateLimiter)
  app.get('/health', (_req, res) => res.status(200).json({ status: 'ok' }))
  app.get('/health/db', (_req, res) => res.status(200).json({ status: 'ok' }))
  app.get('/registry/hero-section', (_req, res) => res.status(200).json({ ok: true }))
  app.post('/api/auth/sign-in/email', (_req, res) => res.status(200).json({ ok: true }))
  app.post('/device/code', (_req, res) => res.status(200).json({ ok: true }))
  app.get('/api/device/verify', (_req, res) => res.status(200).json({ ok: true }))
  app.post('/device/token', (_req, res) => res.status(200).json({ ok: true }))
  app.get('/components', (_req, res) => res.status(200).json({ ok: true }))

  const server = app.listen(0)
  const address = server.address()
  if (!address || typeof address === 'string') {
    server.close()
    throw new Error('Failed to bind ephemeral test port')
  }
  try {
    await run(`http://127.0.0.1:${address.port}`)
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()))
  }
}

describe('createRateLimiter', () => {
  test('enforces window limit, sets Retry-After, and resets after window expires', async () => {
    let clock = 1_000_000
    const limiter = createRateLimiter({
      now: () => clock,
      rules: {
        registry: { bucket: 'registry', windowMs: 10_000, maxRequests: 2 },
      },
    })

    await withTestServer(limiter, async (baseUrl) => {
      const first = await fetch(`${baseUrl}/registry/hero-section`)
      expect(first.status).toBe(200)
      expect(first.headers.get('RateLimit-Limit')).toBe('2')
      expect(first.headers.get('RateLimit-Remaining')).toBe('1')

      const second = await fetch(`${baseUrl}/registry/hero-section`)
      expect(second.status).toBe(200)
      expect(second.headers.get('RateLimit-Remaining')).toBe('0')

      const blocked = await fetch(`${baseUrl}/registry/hero-section`)
      expect(blocked.status).toBe(429)
      expect(blocked.headers.get('Retry-After')).toBe('10')
      const body = apiErrorSchema.parse(await blocked.json())
      expect(body.code).toBe('RATE_LIMITED')

      // Health endpoints are never blocked even after limit is exceeded.
      expect((await fetch(`${baseUrl}/health`)).status).toBe(200)
      expect((await fetch(`${baseUrl}/health/db`)).status).toBe(200)

      // Separate bucket (/components) is unaffected by registry limit.
      expect((await fetch(`${baseUrl}/components`)).status).toBe(200)

      // Advance past window → allowed again.
      clock += 10_001
      const recovered = await fetch(`${baseUrl}/registry/hero-section`)
      expect(recovered.status).toBe(200)
      expect(recovered.headers.get('RateLimit-Remaining')).toBe('1')
    })
  })

  test('applies tighter bucket to /api/auth/* routes', async () => {
    const limiter = createRateLimiter({
      now: () => 5_000,
      rules: {
        auth: { bucket: 'auth', windowMs: 60_000, maxRequests: 1 },
      },
    })

    await withTestServer(limiter, async (baseUrl) => {
      expect((await fetch(`${baseUrl}/api/auth/sign-in/email`, { method: 'POST' })).status).toBe(
        200,
      )
      const blocked = await fetch(`${baseUrl}/api/auth/sign-in/email`, { method: 'POST' })
      expect(blocked.status).toBe(429)
      expect(apiErrorSchema.parse(await blocked.json()).code).toBe('RATE_LIMITED')
    })
  })

  test('isolates device code, verify, and token routes into separate buckets', async () => {
    const limiter = createRateLimiter({
      now: () => 5_000,
      rules: {
        deviceCode: { bucket: 'device-code', windowMs: 60_000, maxRequests: 1 },
        deviceVerify: { bucket: 'device-verify-ip', windowMs: 60_000, maxRequests: 1 },
        deviceToken: { bucket: 'device-token', windowMs: 60_000, maxRequests: 2 },
      },
    })

    await withTestServer(limiter, async (baseUrl) => {
      expect((await fetch(`${baseUrl}/device/code`, { method: 'POST' })).status).toBe(200)
      const codeBlocked = await fetch(`${baseUrl}/device/code`, { method: 'POST' })
      expect(codeBlocked.status).toBe(429)
      expect(apiErrorSchema.parse(await codeBlocked.json()).code).toBe('RATE_LIMITED')

      // Separate buckets stay unaffected when /device/code is exhausted.
      expect((await fetch(`${baseUrl}/api/device/verify`)).status).toBe(200)
      expect((await fetch(`${baseUrl}/api/device/verify`)).status).toBe(429)
      expect((await fetch(`${baseUrl}/device/token`, { method: 'POST' })).status).toBe(200)
      expect((await fetch(`${baseUrl}/device/token`, { method: 'POST' })).status).toBe(200)
      expect((await fetch(`${baseUrl}/device/token`, { method: 'POST' })).status).toBe(429)
      expect((await fetch(`${baseUrl}/components`)).status).toBe(200)
    })
  })

  test('ignores spoofed X-Forwarded-For when trust proxy is disabled (default)', async () => {
    const limiter = createRateLimiter({
      now: () => 5_000,
      rules: {
        deviceCode: { bucket: 'device-code', windowMs: 60_000, maxRequests: 1 },
      },
    })

    await withTestServer(limiter, async (baseUrl) => {
      expect(
        (
          await fetch(`${baseUrl}/device/code`, {
            method: 'POST',
            headers: { 'x-forwarded-for': '203.0.113.1' },
          })
        ).status,
      ).toBe(200)
      expect(
        (
          await fetch(`${baseUrl}/device/code`, {
            method: 'POST',
            headers: { 'x-forwarded-for': '203.0.113.2' },
          })
        ).status,
      ).toBe(429)
    })
  })

  test('uses only the proxy-appended hop when trust proxy is set to 1', async () => {
    const limiter = createRateLimiter({
      now: () => 5_000,
      rules: {
        deviceCode: { bucket: 'device-code', windowMs: 60_000, maxRequests: 1 },
      },
    })

    await withTestServer(
      limiter,
      async (baseUrl) => {
        expect(
          (
            await fetch(`${baseUrl}/device/code`, {
              method: 'POST',
              headers: { 'x-forwarded-for': '198.51.100.1, 203.0.113.9' },
            })
          ).status,
        ).toBe(200)
        // Rotating the client-supplied prefix still resolves to 203.0.113.9.
        expect(
          (
            await fetch(`${baseUrl}/device/code`, {
              method: 'POST',
              headers: { 'x-forwarded-for': '198.51.100.2, 203.0.113.9' },
            })
          ).status,
        ).toBe(429)
        // A different rightmost proxy hop gets its own bucket.
        expect(
          (
            await fetch(`${baseUrl}/device/code`, {
              method: 'POST',
              headers: { 'x-forwarded-for': '198.51.100.2, 203.0.113.10' },
            })
          ).status,
        ).toBe(200)
      },
      1,
    )
  })
})
