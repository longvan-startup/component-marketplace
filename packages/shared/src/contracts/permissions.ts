/**
 * contracts/permissions.ts — what each role may do (issue #559). The one place
 * that answers it: the API decides with `can`, the apps only show accordingly.
 * A role says what you may do; a plan (membership) says what you bought.
 */

import type { UserRole } from './auth'

export const PERMISSIONS = [
  /** Install Pro components without a membership. */
  'pro.install',
  /** Admin routes: components, releases, statistics, the user list. */
  'admin.access',
  /** Moderate the forum and the chat. */
  'community.moderate',
  /** Give and take back Pro. */
  'membership.grant',
  /** Change the role of someone else. */
  'users.setRole',
  /** Read the log of role and plan changes. */
  'audit.read',
] as const

export type Permission = (typeof PERMISSIONS)[number]

const ADMIN: readonly Permission[] = ['pro.install', 'admin.access', 'community.moderate']

const ROLE_PERMISSIONS: Record<UserRole, readonly Permission[]> = {
  user: [],
  seller: [],
  admin: ADMIN,
  super_admin: PERMISSIONS,
}

export function can(role: UserRole | null | undefined, permission: Permission): boolean {
  return Boolean(role && ROLE_PERMISSIONS[role]?.includes(permission))
}

export function rolesWith(permission: Permission): UserRole[] {
  return (Object.keys(ROLE_PERMISSIONS) as UserRole[]).filter((role) => can(role, permission))
}
