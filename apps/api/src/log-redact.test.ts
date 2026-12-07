import { afterEach, describe, expect, test } from 'bun:test'
import { apiErrorSchema } from '@marketplace/shared'
import type { NextFunction, Request, Response } from 'express'
import { ApiHttpError, errorHandler } from './errors'
import { formatSafeLogError, redactSecrets } from './log-redact'

const originalNodeEnv = process.env.NODE_ENV
const originalConsoleError = console.error

afterEach(() => {
  process.env.NODE_ENV = originalNodeEnv
  console.error = originalConsoleError
})

function makeMockResponse() {
  const state: { statusCode: number | null; body: unknown } = { statusCode: null, body: null }
  const res = {
    status(code: number) {
      state.statusCode = code
      return this
    },
    json(payload: unknown) {
      state.body = payload
      return this
    },
  } as unknown as Response
  return { res, state }
}

describe('redactSecrets (development/test diagnostics)', () => {
  test('redacts postgres://, postgresql://, Bearer, PAT, Resend keys, query, and JSON/KV secrets', () => {
    const raw = [
      'pg1=postgres://alice:super_pw_1@db.example.com:5432/app',
      'pg2=postgresql://bob:other_pw_2@ep-host.neon.tech/neondb?sslmode=require',
      'auth=Bearer eyJhbGciOiJIUzI1NiJ9.payload.sig',
      'pat=cmp_pat_0123456789abcdef0123456789abcdef',
      'resend=re_test_1234567890abcdef',
      'url=https://app.example.com/reset?token=reset_secret_999&next=/',
      'json={"password":"my_secret_pw","apiKey":"key_secret_888"}',
      'kv=secret=top_secret_val',
    ].join(' ')

    const result = redactSecrets(raw)
    expect(result).toContain('postgres://[REDACTED]@db.example.com:5432/app')
    expect(result).toContain('postgresql://[REDACTED]@ep-host.neon.tech/neondb')
    expect(result).toContain('Bearer [REDACTED]')
    expect(result).toContain('cmp_pat_[REDACTED]')
    expect(result).toContain('re_[REDACTED]')
    expect(result).toContain('?token=[REDACTED]')
    expect(result).toContain('"password":"[REDACTED]"')
    expect(result).toContain('"apiKey":"[REDACTED]"')
    expect(result).toContain('secret=[REDACTED]')

    for (const leaked of [
      'super_pw_1',
      'other_pw_2',
      'eyJhbGciOiJIUzI1NiJ9',
      '0123456789abcdef0123456789abcdef',
      're_test_1234567890abcdef',
      'reset_secret_999',
      'my_secret_pw',
      'key_secret_888',
      'top_secret_val',
    ]) {
      expect(result).not.toContain(leaked)
    }
  })

  test('preserves normal diagnostic messages without over-redacting', () => {
    const normal = 'connect ECONNREFUSED 127.0.0.1:5433 — Component not found'
    expect(redactSecrets(normal)).toBe(normal)
  })

  test('normalizes CR/LF to prevent log injection and bounds oversized strings', () => {
    const injected = 'first line\r\n[api] forged line\nthird\tline'
    expect(redactSecrets(injected)).toBe('first line [api] forged line third line')

    const oversized = 'a'.repeat(700)
    const bounded = redactSecrets(oversized)
    expect(bounded.endsWith('...[truncated]')).toBe(true)
    expect(bounded.length).toBeLessThan(540)
  })
})

describe('formatSafeLogError', () => {
  test('production logs only allowlisted metadata and never leaks arbitrary non-regex secrets', () => {
    const arbitrarySecret = 'UNMATCHED_RAW_SECRET_STRING_XYZ_9911'
    const inner = new Error(`inner ${arbitrarySecret}`)
    const outer = new Error(`outer ${arbitrarySecret}`, { cause: inner })
    outer.name = `CustomName_${arbitrarySecret}`
    ;(outer as Error & { code?: string }).code = `ERR_${arbitrarySecret}`

    const logged = formatSafeLogError(outer, {
      isProduction: true,
      status: 500,
      isApiHttpError: false,
    })

    expect(logged).toEqual({
      handled: false,
      status: 500,
      errorType: 'Error',
    })
    expect(JSON.stringify(logged)).not.toContain(arbitrarySecret)

    const unknownObj = { secretField: arbitrarySecret, toJSON: () => ({ leak: arbitrarySecret }) }
    const loggedUnknown = formatSafeLogError(unknownObj, {
      isProduction: true,
      status: 500,
    })
    expect(loggedUnknown).toEqual({
      handled: false,
      status: 500,
      errorType: 'UnknownError',
    })
    expect(JSON.stringify(loggedUnknown)).not.toContain(arbitrarySecret)
  })

  test('development handles circular Error.cause and non-Error values without crashing', () => {
    const errA = new Error('root failure with Bearer abc123')
    const errB = new Error('wrapper failure', { cause: errA })
    ;(errA as Error & { cause?: unknown }).cause = errB

    const logged = formatSafeLogError(errB, { isProduction: false, status: 500 })
    expect(logged.message).toBe('wrapper failure')
    expect(logged.cause).toContain('root failure with Bearer [REDACTED]')
    expect(logged.stack).toContain('Error: wrapper failure')

    const circularPlain: Record<string, unknown> = { secret: 'must-not-stringify' }
    circularPlain.self = circularPlain
    const loggedPlain = formatSafeLogError(circularPlain, { isProduction: false, status: 500 })
    expect(loggedPlain.errorType).toBe('UnknownError')
    expect(loggedPlain.message).toBe('[Non-Error thrown: object]')
  })
})

describe('errorHandler integration', () => {
  test('preserves HTTP response contract and suppresses raw secrets in production logs', () => {
    process.env.NODE_ENV = 'production'
    const captured: unknown[][] = []
    console.error = (...args: unknown[]) => {
      captured.push(args)
    }

    const { res, state } = makeMockResponse()
    const rawSecret = 'UNMATCHED_PROD_SECRET_4242'
    errorHandler(
      new Error(`pg=postgresql://u:p@host/db ${rawSecret}`),
      {} as Request,
      res,
      (() => undefined) as NextFunction,
    )

    expect(state.statusCode).toBe(500)
    expect(apiErrorSchema.parse(state.body)).toEqual({
      code: 'INTERNAL_ERROR',
      message: 'Internal server error',
      status: 500,
    })
    expect(captured).toHaveLength(1)
    expect(captured[0]?.[0]).toBe('[api] request error')
    expect(captured[0]?.[1]).toEqual({
      handled: false,
      status: 500,
      errorType: 'Error',
    })
    expect(JSON.stringify(captured)).not.toContain(rawSecret)
  })

  test('preserves ApiHttpError HTTP envelope and logs redacted diagnostics in test env', () => {
    process.env.NODE_ENV = 'test'
    const captured: unknown[][] = []
    console.error = (...args: unknown[]) => {
      captured.push(args)
    }

    const { res, state } = makeMockResponse()
    errorHandler(
      new ApiHttpError(404, 'NOT_FOUND', 'Component not found'),
      {} as Request,
      res,
      (() => undefined) as NextFunction,
    )

    expect(state.statusCode).toBe(404)
    expect(apiErrorSchema.parse(state.body)).toEqual({
      code: 'NOT_FOUND',
      message: 'Component not found',
      status: 404,
    })
    expect(captured).toHaveLength(1)
    expect(captured[0]?.[0]).toBe('[api] request error')
    expect(captured[0]?.[1]).toMatchObject({
      handled: true,
      status: 404,
      errorType: 'ApiHttpError',
      code: 'NOT_FOUND',
      message: 'Component not found',
    })
  })
})
