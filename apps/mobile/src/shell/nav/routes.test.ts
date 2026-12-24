import { describe, expect, test } from 'bun:test'

import { isAuthRoute } from './routes'

describe('routes', () => {
  test('auth pages are told apart from the rest', () => {
    expect(isAuthRoute({ name: 'login' })).toBe(true)
    expect(isAuthRoute({ name: 'faq' })).toBe(false)
    expect(isAuthRoute(null)).toBe(false)
  })
})
