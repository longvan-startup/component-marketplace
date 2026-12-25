/** The signed-in user's plan, read once and shared by the pricing cards and the account page. */
import type { Membership } from '@marketplace/shared'
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

import {
  createDemoMembershipSource,
  createHttpMembershipSource,
  type MembershipActionError,
  membershipActionError,
} from '../../data/account/membership-source'
import { useSession } from './session-context'

export type MembershipView =
  | { kind: 'loading' }
  | { kind: 'signed-out' }
  | { kind: 'unavailable' }
  | { kind: 'ready'; membership: Membership }

interface MembershipValue {
  view: MembershipView
  /** the call in flight, so a button can show it and refuse a second press */
  busy: 'checkout' | 'cancel' | null
  /** why the last action failed, until the next one starts */
  error: MembershipActionError | null
  checkout: () => Promise<void>
  cancel: () => Promise<void>
  reload: () => Promise<void>
}

const MembershipContext = createContext<MembershipValue | null>(null)

export function MembershipProvider({ children }: { children: ReactNode }) {
  const { status, mode, apiBaseUrl } = useSession()
  const source = useMemo(
    () =>
      mode === 'live'
        ? createHttpMembershipSource({ baseUrl: apiBaseUrl })
        : createDemoMembershipSource(),
    [mode, apiBaseUrl],
  )
  const [view, setView] = useState<MembershipView>({ kind: 'loading' })
  const [busy, setBusy] = useState<MembershipValue['busy']>(null)
  const [error, setError] = useState<MembershipActionError | null>(null)

  const reload = useCallback(async () => {
    try {
      setView({ kind: 'ready', membership: await source.get() })
    } catch (failure) {
      const guest = membershipActionError(failure) === 'unauthenticated'
      setView({ kind: guest ? 'signed-out' : 'unavailable' })
    }
  }, [source])

  useEffect(() => {
    setError(null)
    if (status === 'loading') setView({ kind: 'loading' })
    else if (status === 'guest') setView({ kind: 'signed-out' })
    else if (status === 'unavailable') setView({ kind: 'unavailable' })
    else void reload()
  }, [status, reload])

  const value = useMemo<MembershipValue>(() => {
    const run = async (action: 'checkout' | 'cancel') => {
      setError(null)
      setBusy(action)
      try {
        await source[action]()
        await reload()
      } catch (failure) {
        setError(membershipActionError(failure))
      } finally {
        setBusy(null)
      }
    }
    return {
      view,
      busy,
      error,
      checkout: () => run('checkout'),
      cancel: () => run('cancel'),
      reload,
    }
  }, [view, busy, error, source, reload])
  return <MembershipContext.Provider value={value}>{children}</MembershipContext.Provider>
}

export function useMembership(): MembershipValue {
  const value = useContext(MembershipContext)
  if (!value) throw new Error('useMembership needs a MembershipProvider')
  return value
}
