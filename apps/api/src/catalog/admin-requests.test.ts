import { describe, expect, test } from 'bun:test'

import { ApiHttpError } from '../errors'
import { escapeLikePattern } from './admin-queries'
import { parseAdminComponentsListRequest, parseAdminUsersListRequest } from './admin-requests'

describe('escapeLikePattern', () => {
  test('escapes backslash, percent, and underscore for SQL LIKE', () => {
    expect(escapeLikePattern('100%_a\\b')).toBe('100\\%\\_a\\\\b')
    expect(escapeLikePattern('plain-name')).toBe('plain-name')
  })
})

describe('parseAdminComponentsListRequest', () => {
  test('defaults to both publication states, newest sort, and shared pagination defaults', () => {
    expect(parseAdminComponentsListRequest({})).toEqual({
      sort: 'newest',
      page: 1,
      pageSize: 12,
    })
  })

  test('converts exact query strings, trims q, and coerces pagination', () => {
    expect(
      parseAdminComponentsListRequest({
        published: 'false',
        q: '  button  ',
        category: 'react-component',
        accessTier: 'pro',
        sort: 'popular',
        page: '2',
        pageSize: '24',
      }),
    ).toEqual({
      published: false,
      q: 'button',
      category: 'react-component',
      accessTier: 'pro',
      sort: 'popular',
      page: 2,
      pageSize: 24,
    })
  })

  test('invalid values return 422 VALIDATION_QUERY without echoing values', () => {
    try {
      parseAdminComponentsListRequest({
        published: 'maybe',
        category: 'unknown-cat',
        accessTier: 'vip',
        sort: 'oldest',
        q: 'x'.repeat(101),
        page: '0',
      })
      expect.unreachable()
    } catch (error) {
      expect(error).toBeInstanceOf(ApiHttpError)
      const httpError = error as ApiHttpError
      expect(httpError.status).toBe(422)
      expect(httpError.code).toBe('VALIDATION_QUERY')
      const details = httpError.details?.join(' ') ?? ''
      expect(details).not.toContain('maybe')
      expect(details).not.toContain('unknown-cat')
      expect(details).not.toContain('vip')
      expect(details).not.toContain('oldest')
    }
  })

  test('repeated query values are rejected', () => {
    expect(() => parseAdminComponentsListRequest({ published: ['true', 'false'] })).toThrow(
      ApiHttpError,
    )
  })
})

describe('parseAdminUsersListRequest', () => {
  test('defaults to page 1, pageSize 12 and parses valid filters', () => {
    expect(parseAdminUsersListRequest({})).toEqual({ page: 1, pageSize: 12 })
    expect(
      parseAdminUsersListRequest({ q: 'alice', role: 'admin', plan: 'pro', page: '2' }),
    ).toEqual({ q: 'alice', role: 'admin', plan: 'pro', page: 2, pageSize: 12 })
  })

  test('invalid role or plan returns 422 VALIDATION_QUERY without echoing values', () => {
    try {
      parseAdminUsersListRequest({ role: 'root', plan: 'vip' })
      expect.unreachable()
    } catch (error) {
      expect(error).toBeInstanceOf(ApiHttpError)
      const httpError = error as ApiHttpError
      expect(httpError.status).toBe(422)
      expect(httpError.code).toBe('VALIDATION_QUERY')
      expect(httpError.details?.join(' ')).not.toContain('root')
    }
  })
})
