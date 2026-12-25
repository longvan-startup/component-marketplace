/** Pages above the tabs, kept as a stack so back returns to the previous one. */
import { useCallback, useMemo, useState } from 'react'

import type { NewThreadStart } from '../../features/community/thread/use-new-thread'

export type LegalSection = 'terms' | 'privacy' | 'license'
export type AuthRoute =
  { name: 'login' | 'register' | 'forgot' } | { name: 'reset'; token: string | null }
export type PageRoute =
  | { name: 'pricing' | 'guides' | 'faq' | 'security' }
  | { name: 'legal'; section?: LegalSection }
  | { name: 'verify'; ok: boolean }
  | { name: 'thread'; id: string }
  | ({ name: 'new-thread' } & NewThreadStart)
/** A link the app has no page for. */
export type LostRoute = { name: 'not-found'; path: string }
export type Route = AuthRoute | PageRoute | LostRoute

const AUTH_NAMES: readonly string[] = ['login', 'register', 'forgot', 'reset']

export function isAuthRoute(route: Route | null): route is AuthRoute {
  return route !== null && AUTH_NAMES.includes(route.name)
}

export function useRoutes() {
  const [stack, setStack] = useState<readonly Route[]>([])
  const open = useCallback((route: Route) => {
    setStack((current) =>
      current.at(-1)?.name === route.name ? [...current.slice(0, -1), route] : [...current, route],
    )
  }, [])
  const back = useCallback(() => setStack((current) => current.slice(0, -1)), [])
  const clear = useCallback(() => setStack([]), [])
  /** Swaps the top page; going to the page right under it just goes back. */
  const replace = useCallback((route: Route) => {
    setStack((current) => {
      const under = current.slice(0, -1)
      return under.at(-1)?.name === route.name ? under : [...under, route]
    })
  }, [])
  return useMemo(
    () => ({ current: stack.at(-1) ?? null, open, back, clear, replace }),
    [stack, open, back, clear, replace],
  )
}
