/** Who is signed in, shared by the header, the menu and the account pages. */
import type { AuthUser } from '@marketplace/shared'
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react'
import { authBaseUrl } from '../../api-base'
import {
  type ApiMode,
  type AuthSource,
  createDemoAuthSource,
  createHttpAuthSource,
} from '../../data/auth/auth-source'
import { restoreSession } from '../../data/http/session-cookie'
import { WEB_BASE_URL } from '../../web-url'
import {
  finishLogoutAction,
  initialSessionState,
  type SessionAction,
  type SessionStatus,
  sessionReducer,
} from './session-state'
import { sessionStorage } from './session-storage'
import { useAccountLists } from './use-account-lists'

interface Session {
  user: AuthUser | null
  status: SessionStatus
  pendingAction: SessionAction | null
  signOutFailed: boolean
  mode: ApiMode
  /** base of the catalog, plan and token calls */
  apiBaseUrl: string
  source: AuthSource
  refresh: () => Promise<void>
  /** shows a saved name at once, without reading the session again */
  patchUser: (patch: Partial<Pick<AuthUser, 'name' | 'image'>>) => void
  signOut: () => Promise<boolean>
  signOutEverywhere: () => Promise<boolean>
}

const SessionContext = createContext<Session | null>(null)

export function SessionProvider({
  apiBaseUrl,
  mode,
  children,
}: {
  apiBaseUrl: string
  mode: ApiMode
  children: ReactNode
}) {
  const [state, dispatch] = useReducer(sessionReducer, initialSessionState)
  const source = useMemo(
    () =>
      mode === 'live'
        ? createHttpAuthSource({ baseUrl: authBaseUrl(apiBaseUrl) }, WEB_BASE_URL)
        : createDemoAuthSource(),
    [apiBaseUrl, mode],
  )

  const refresh = useCallback(async () => {
    dispatch({ type: 'session-loading' })
    try {
      dispatch({ type: 'session-loaded', user: await source.getSession() })
    } catch {
      dispatch({ type: 'session-unavailable' })
    }
  }, [source])
  useEffect(() => {
    void restoreSession(sessionStorage).then(refresh)
  }, [refresh])

  /* sample accounts have no list on the API */
  const accountId = mode === 'live' ? state.user?.id : null
  useAccountLists(accountId ?? (state.status === 'loading' ? undefined : null), apiBaseUrl)

  const value = useMemo<Session>(() => {
    const leave = (action: SessionAction, run: () => Promise<void>) => {
      dispatch({ type: 'action-started', action })
      return finishLogoutAction(() => run().then(() => true), dispatch)
    }
    return {
      user: state.user,
      status: state.status,
      pendingAction: state.pendingAction,
      signOutFailed: state.actionError !== null,
      mode,
      apiBaseUrl,
      source,
      refresh,
      patchUser: (patch) => dispatch({ type: 'user-patched', patch }),
      signOut: () => leave('signOut', source.signOut),
      signOutEverywhere: () => leave('signOutEverywhere', source.signOutEverywhere),
    }
  }, [state, mode, apiBaseUrl, source, refresh])

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession(): Session {
  const session = useContext(SessionContext)
  if (!session) throw new Error('useSession needs a SessionProvider')
  return session
}
