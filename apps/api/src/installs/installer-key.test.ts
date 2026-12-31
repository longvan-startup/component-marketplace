import { describe, expect, test } from 'bun:test'
import type { Request } from 'express'

import { installerIp, installerKey } from './installer-key'

const base = {
  secret: 'installer-test-secret',
  now: new Date('2026-12-31T23:59:59Z'),
  userId: null,
  ip: '203.0.113.7',
}

function request(headers: Record<string, string>, ip: string): Request {
  return { ip, get: (name: string) => headers[name.toLowerCase()] } as unknown as Request
}

describe('installer key', () => {
  test('is stable within a month, changes with month, person and secret, and hides the IP', () => {
    const key = installerKey(base)
    expect(key).toMatch(/^[0-9a-f]{64}$/)
    expect(installerKey({ ...base, now: new Date('2026-12-01T00:00:00Z') })).toBe(key)
    expect(installerKey({ ...base, now: new Date('2027-01-01T00:00:00Z') })).not.toBe(key)
    expect(installerKey({ ...base, ip: '203.0.113.8' })).not.toBe(key)
    expect(installerKey({ ...base, secret: 'another-secret' })).not.toBe(key)
  })

  test('uses the account and ignores the IP for a signed-in installer', () => {
    const user = { ...base, userId: 'user-1' }
    expect(installerKey({ ...user, ip: '198.51.100.1' })).toBe(installerKey(user))
    expect(installerKey(user)).not.toBe(installerKey(base))
  })

  test('trusts the Vercel address header on Vercel only', () => {
    const req = request({ 'x-vercel-forwarded-for': '203.0.113.7' }, '10.0.0.1')
    expect(installerIp(req, true)).toBe('203.0.113.7')
    expect(installerIp(req, false)).toBe('10.0.0.1')
    expect(installerIp(request({}, '10.0.0.1'), true)).toBe('10.0.0.1')
  })
})
