import type { AuthUser } from '@marketplace/shared'
import type { NavSessionStatus } from '../../components/layout/nav/nav-session-state'
import type { ApiMode } from '../auth/auth-source'
import type { AdminBlock } from './admin-source'

export type AdminSessionGate = 'allow' | 'loading' | AdminBlock

/** Checks whether the current session may enter `/admin` before firing admin API calls.
 * In `mock` mode the gate opens immediately so offline previews and parity checks work.
 * In `live` mode non-admins are blocked immediately from session role without waiting for 403.
 */
export function resolveSessionAdminGate(
  apiMode: ApiMode,
  sessionStatus: NavSessionStatus,
  user: AuthUser | null,
): AdminSessionGate {
  if (apiMode === 'mock') return 'allow'
  if (sessionStatus === 'loading') return 'loading'
  if (sessionStatus === 'unavailable') return 'unavailable'
  if (sessionStatus === 'guest' || !user) return 'signin'
  return user.role === 'admin' ? 'allow' : 'denied'
}

/** Whether the navigation account menu should show the Admin entry. */
export function isAdminUser(user: AuthUser | null): boolean {
  return user?.role === 'admin'
}
