import type { AuthUser } from '@marketplace/shared'

/** Whether the navigation account menu should show the Admin entry. */
export function isAdminUser(user: AuthUser | null): boolean {
  return user?.role === 'admin'
}
