import { describe, expect, test } from 'bun:test'
import type { NextFunction, Request, Response } from 'express'

import { errorHandler } from './errors'
import { createServer } from './index'
import { getRequestId, resolveRequestId } from './request-id'
import { makeTestEnv } from './test-env'

const UUID_V4_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

describe('resolveRequestId', () => {
  test('accepts safe incoming X-Request-Id values and trims whitespace', () => {
    expect(resolveRequestId('req-123_abc:456.789')).toBe('req-123_abc:456.789')
    expect(resolveRequestId('  trace-01  ')).toBe('trace-01')
    expect(resolveRequestId(['first-id', 'second-id'])).toBe('first-id')
  })

  test('generates a UUID v4 when missing, oversized, or containing unsafe characters', () => {
    for (const raw of [
      undefined,
      '',
      '   ',
      'line1\nline2',
      'bad\rid',
      'bad id with spaces',
      'a'.repeat(65),
    ]) {
      expect(resolveRequestId(raw)).toMatch(UUID_V4_REGEX)
    }
  })
})

describe('X-Request-Id HTTP correlation', () => {
  test('generates X-Request-Id when missing and echoes safe incoming IDs including CORS errors', async () => {
    const { app } = createServer({
      env: makeTestEnv({
        PORT: 4000,
        CORS_ORIGINS: ['https://web.example.test'],
        MEMBERSHIP_MOCK_CHECKOUT_ENABLED: false,
      }),
      db: undefined,
    })

    const server = app.listen(0)
    const port = (server.address() as { port: number }).port
    const baseUrl = `http://127.0.0.1:${port}`

    try {
      const generated = await fetch(`${baseUrl}/health`)
      expect(generated.status).toBe(200)
      expect(generated.headers.get('x-request-id')).toMatch(UUID_V4_REGEX)

      const propagated = await fetch(`${baseUrl}/health`, {
        headers: { 'x-request-id': 'web-trace-999' },
      })
      expect(propagated.status).toBe(200)
      expect(propagated.headers.get('x-request-id')).toBe('web-trace-999')

      const preflight = await fetch(`${baseUrl}/components`, {
        method: 'OPTIONS',
        headers: {
          origin: 'https://web.example.test',
          'x-request-id': 'preflight-1',
        },
      })
      expect(preflight.status).toBe(204)
      expect(preflight.headers.get('access-control-allow-headers')).toContain('X-Request-Id')
      expect(preflight.headers.get('access-control-expose-headers')).toContain('X-Request-Id')
      expect(preflight.headers.get('x-request-id')).toBe('preflight-1')

      const injected = await fetch(`${baseUrl}/not-found-route`, {
        headers: { 'x-request-id': 'bad value with spaces' },
      })
      expect(injected.status).toBe(404)
      expect(injected.headers.get('x-request-id')).toMatch(UUID_V4_REGEX)
    } finally {
      await new Promise<void>((resolve) => server.close(() => resolve()))
    }
  })

  test('errorHandler attaches res.locals.requestId to server error logs when present', () => {
    const origError = console.error
    const captured: unknown[][] = []
    console.error = (...args: unknown[]) => {
      captured.push(args)
    }

    try {
      const res = {
        locals: { requestId: 'corr-err-42' },
        status() {
          return this
        },
        json() {
          return this
        },
      } as unknown as Response

      expect(getRequestId(res)).toBe('corr-err-42')
      errorHandler(new Error('boom'), {} as Request, res, (() => undefined) as NextFunction)
      expect(captured).toHaveLength(1)
      expect(captured[0]?.[1]).toMatchObject({
        requestId: 'corr-err-42',
        status: 500,
        errorType: 'Error',
      })
    } finally {
      console.error = origError
    }
  })
})
