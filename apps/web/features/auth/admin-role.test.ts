import { expect, test } from 'bun:test'
import type { AuthUser, UserRole } from '@marketplace/shared'
import { isAdminUser, isModerator } from './admin-role'

const withRole = (role: UserRole) => ({ id: 'u1', role }) as AuthUser

test('admins and super admins get the Admin entry and may moderate', () => {
  for (const role of ['admin', 'super_admin'] as const) {
    expect(isAdminUser(withRole(role)), role).toBe(true)
    expect(isModerator(withRole(role)), role).toBe(true)
  }
})

test('nobody else does', () => {
  for (const user of [null, withRole('user'), withRole('seller')]) {
    expect(isAdminUser(user)).toBe(false)
    expect(isModerator(user)).toBe(false)
  }
})
