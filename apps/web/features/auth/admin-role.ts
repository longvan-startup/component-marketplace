import { type AuthUser, can } from '@marketplace/shared'

/** Whether the navigation account menu should show the Admin entry. */
export function isAdminUser(user: AuthUser | null): boolean {
  return can(user?.role, 'admin.access')
}

/** Whether this person may act on posts of others in Community. */
export function isModerator(user: AuthUser | null): boolean {
  return can(user?.role, 'community.moderate')
}
