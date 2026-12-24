import type { AuthUser } from '@marketplace/shared'

export type SessionStatus = 'loading' | 'authenticated' | 'guest' | 'unavailable'
export type SessionAction = 'signOut' | 'signOutEverywhere'

export type SessionState = {
  user: AuthUser | null
  status: SessionStatus
  pendingAction: SessionAction | null
  actionError: string | null
}

export const initialSessionState: SessionState = {
  user: null,
  status: 'loading',
  pendingAction: null,
  actionError: null,
}

/** A code, not a sentence: the view shows it in the page's language. */
export const SESSION_ACTION_ERROR = 'sign-out-failed'

export type SessionEvent =
  | { type: 'session-loading' }
  | { type: 'session-loaded'; user: AuthUser | null }
  | { type: 'session-unavailable' }
  | { type: 'user-patched'; patch: Partial<Pick<AuthUser, 'name' | 'image'>> }
  | { type: 'action-started'; action: SessionAction }
  | { type: 'action-failed' }
  | { type: 'action-succeeded' }

export function sessionReducer(state: SessionState, event: SessionEvent): SessionState {
  switch (event.type) {
    case 'session-loading':
      return { ...state, status: 'loading', actionError: null }
    case 'session-loaded':
      return {
        user: event.user,
        status: event.user ? 'authenticated' : 'guest',
        pendingAction: null,
        actionError: null,
      }
    case 'user-patched':
      // Only a signed-in user can be renamed; a late reply after sign-out is dropped.
      return state.user ? { ...state, user: { ...state.user, ...event.patch } } : state
    case 'session-unavailable':
      return { ...state, user: null, status: 'unavailable', pendingAction: null }
    case 'action-started':
      return { ...state, pendingAction: event.action, actionError: null }
    case 'action-failed':
      return { ...state, pendingAction: null, actionError: SESSION_ACTION_ERROR }
    case 'action-succeeded':
      return {
        ...state,
        user: null,
        status: 'guest',
        pendingAction: null,
        actionError: null,
      }
  }
}

export async function finishLogoutAction(
  execute: () => Promise<boolean>,
  dispatch: (event: SessionEvent) => void,
): Promise<boolean> {
  try {
    if (!(await execute())) throw new Error('Logout was not confirmed')
    dispatch({ type: 'action-succeeded' })
    return true
  } catch {
    dispatch({ type: 'action-failed' })
    return false
  }
}
