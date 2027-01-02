import { describe, expect, test } from 'bun:test'
import { userRoleSchema } from './auth'
import { can, PERMISSIONS, rolesWith } from './permissions'

describe('role permissions (#559)', () => {
  test('matches the table in the issue', () => {
    const table = Object.fromEntries(
      userRoleSchema.options.map((role) => [role, PERMISSIONS.filter((p) => can(role, p))]),
    )
    expect(table).toEqual({
      user: [],
      seller: [],
      admin: ['pro.install', 'admin.access', 'community.moderate'],
      super_admin: [...PERMISSIONS],
    })
  })

  test('a missing or unknown role may do nothing', () => {
    for (const permission of PERMISSIONS) {
      expect(can(undefined, permission)).toBe(false)
      expect(can(null, permission)).toBe(false)
      expect(can('owner' as never, permission)).toBe(false)
    }
    expect(rolesWith('users.setRole')).toEqual(['super_admin'])
  })
})
