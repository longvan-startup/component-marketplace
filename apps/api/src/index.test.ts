/**
 * Smoke test thật (bun:test): boot server trên port ephemeral,
 * gọi GET /health và GET /, assert đúng contract đã cam kết.
 *
 * Là "contract" mà Docker healthcheck (compose) và CI runtime kiểm tra.
 */

import { afterAll, describe, expect, spyOn, test } from 'bun:test'
import { parseApiEnv } from './env'
import { createServer, resolveMountPaths } from './index'

// Env cố định (không phụ thuộc .env thật/process env của CI):	tests contract
// phải tự vạch — DATABASE_URL luôn vắng để /health/db khẳng định 503 unconfig.
const fixedEnv = parseApiEnv({})

const { app } = createServer({ env: fixedEnv })

const server = app.listen(0)
const port = (server.address() as { port: number }).port

afterAll(() => {
  server.close()
})

describe('API smoke', () => {
  test('request logs redact auth paths, including password reset tokens', async () => {
    const log = spyOn(console, 'log').mockImplementation(() => {})
    try {
      for (const path of [
        '/api/auth/reset-password/example-token',
        '/API/AUTH/reset-password/other-token',
      ]) {
        const res = await fetch(`http://127.0.0.1:${port}${path}?secret=query-value`)
        expect(res.status).toBe(503)
      }
      const normal = await fetch(`http://127.0.0.1:${port}/missing`)
      expect(normal.status).toBe(404)

      const messages = log.mock.calls.map((call) => String(call[0]))
      expect(messages.filter((message) => message.includes('/api/auth/[redacted]'))).toHaveLength(2)
      expect(messages.some((message) => message.includes('/missing'))).toBe(true)
      expect(messages.join(' ')).not.toContain('example-token')
      expect(messages.join(' ')).not.toContain('other-token')
      expect(messages.join(' ')).not.toContain('query-value')
    } finally {
      log.mockRestore()
    }
  })

  test('GET /health trả 200 đúng contract', async () => {
    const res = await fetch(`http://127.0.0.1:${port}/health`)

    expect(res.status).toBe(200)
    const body = (await res.json()) as {
      status: string
      service: string
      app: string
      version: string
    }
    expect(body.status).toBe('ok')
    expect(body.service).toBe('api')
    expect(body.app).toBe('component-marketplace')
    expect(body.version).toBe('0.1.0')
  })

  test('GET /health/db: 503 khi chưa cấu hình DATABASE_URL (không lộ chi tiết lỗi)', async () => {
    // Backup/restore env — handler đọc DATABASE_URL lúc request, nên xoá env tạm là đủ
    const original = process.env.DATABASE_URL
    delete process.env.DATABASE_URL
    try {
      const res = await fetch(`http://127.0.0.1:${port}/health/db`)

      expect(res.status).toBe(503)
      const body = (await res.json()) as { status: string; database: string; error?: string }
      expect(body.status).toBe('degraded')
      expect(body.database).toBe('unconfigured')
      // Không được trả chi tiết lỗi database về client
      expect(body.error).toBeUndefined()
    } finally {
      if (original !== undefined) process.env.DATABASE_URL = original
    }
  })

  test('GET / trả 200 — API đã boot', async () => {
    const res = await fetch(`http://127.0.0.1:${port}/`)

    expect(res.status).toBe(200)
    const body = (await res.json()) as { message: string }
    expect(body.message).toContain('skeleton OK')
  })
})

describe('Vercel Services mounts (env VERCEL)', () => {
  test('mặc định (Docker/host): chỉ mount `/`', () => {
    expect(resolveMountPaths(undefined)).toEqual(['/'])
  })

  test('VERCEL set: mount song song `/api` + `/` — public ingress dùng prefix, binding calls không', async () => {
    process.env.VERCEL = '1'
    try {
      const { app: vercelApp } = createServer({ env: fixedEnv })
      const s = vercelApp.listen(0)
      const p = (s.address() as { port: number }).port
      try {
        // Public surface qua rewrite: same path prefix /api (docs/services/routing)
        const viaPrefix = await fetch(`http://127.0.0.1:${p}/api/health`)
        expect(viaPrefix.status).toBe(200)

        // Internal binding call không đi qua rewrite: path gốc vẫn hoạt động
        const viaBinding = await fetch(`http://127.0.0.1:${p}/health`)
        expect(viaBinding.status).toBe(200)
      } finally {
        s.close()
      }
    } finally {
      delete process.env.VERCEL
    }
  })
})

describe('CORS preflight (#365)', () => {
  test('allowed origin OPTIONS includes DELETE in Access-Control-Allow-Methods', async () => {
    const { app: corsApp } = createServer({
      env: { ...fixedEnv, CORS_ORIGINS: ['http://localhost:3200'] },
      db: undefined,
    })
    const s = corsApp.listen(0)
    const p = (s.address() as { port: number }).port
    try {
      const allowedRes = await fetch(`http://127.0.0.1:${p}/me/tokens/123`, {
        method: 'OPTIONS',
        headers: {
          Origin: 'http://localhost:3200',
          'Access-Control-Request-Method': 'DELETE',
        },
      })
      expect(allowedRes.status).toBe(204)
      expect(allowedRes.headers.get('Access-Control-Allow-Origin')).toBe('http://localhost:3200')
      expect(allowedRes.headers.get('Access-Control-Allow-Methods')).toContain('DELETE')

      const blockedRes = await fetch(`http://127.0.0.1:${p}/me/tokens/123`, {
        method: 'OPTIONS',
        headers: {
          Origin: 'https://evil.example.com',
          'Access-Control-Request-Method': 'DELETE',
        },
      })
      expect(blockedRes.status).toBe(403)
    } finally {
      s.close()
    }
  })
})
