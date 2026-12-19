import { describe, expect, test } from 'bun:test'
import {
  adminStatsResponseSchema,
  adminUsersListRequestSchema,
  adminUsersListResponseSchema,
} from './admin'
import { authUserSchema } from './auth'

describe('admin contracts (#384)', () => {
  test('authUserSchema accepts optional role while remaining backwards-compatible', () => {
    const base = {
      id: '11111111-1111-4111-8111-111111111111',
      email: 'admin@luva.dev',
      name: 'Admin',
      emailVerified: true,
    }
    expect(authUserSchema.parse(base).role).toBeUndefined()
    expect(authUserSchema.parse({ ...base, role: 'admin' }).role).toBe('admin')
    expect(authUserSchema.safeParse({ ...base, role: 'superadmin' }).success).toBe(false)
  })

  test('adminUsersListRequestSchema validates pagination and filters', () => {
    expect(adminUsersListRequestSchema.parse({})).toEqual({ page: 1, pageSize: 12 })
    expect(
      adminUsersListRequestSchema.parse({
        q: '  alice@luva.dev  ',
        role: 'admin',
        plan: 'pro',
        page: '2',
        pageSize: '24',
      }),
    ).toEqual({
      q: 'alice@luva.dev',
      role: 'admin',
      plan: 'pro',
      page: 2,
      pageSize: 24,
    })
    expect(adminUsersListRequestSchema.safeParse({ plan: 'enterprise' }).success).toBe(false)
  })

  test('adminStatsResponseSchema and adminUsersListResponseSchema parse valid payloads', () => {
    const stats = adminStatsResponseSchema.parse({
      components: {
        total: 15,
        published: 12,
        draft: 3,
        byCategory: { animation: 6, 'react-component': 6, tool: 3 },
        byTier: { free: 8, pro: 7 },
      },
      users: { total: 42, proMembers: 9 },
    })
    expect(stats.components.total).toBe(15)

    const users = adminUsersListResponseSchema.parse({
      items: [
        {
          id: '11111111-1111-4111-8111-111111111111',
          email: 'user@luva.dev',
          name: 'User',
          role: 'user',
          emailVerified: true,
          plan: 'free',
          createdAt: '2026-12-16T00:00:00.000Z',
        },
      ],
      page: 1,
      pageSize: 12,
      total: 1,
    })
    expect(users.items[0]?.plan).toBe('free')
  })
})
