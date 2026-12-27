'use client'

import type { Membership } from '@marketplace/shared'
import type { ApiMode } from '@marketplace/web-kit/session/auth-source'
import { useNavSession } from '@marketplace/web-kit/session/nav-session'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  getMembershipSource,
  type MembershipActionError,
  membershipActionError,
} from '../../features/membership/membership-source'

export type MembershipView =
  | { kind: 'loading' }
  | { kind: 'signed-out' }
  | { kind: 'unavailable' }
  | { kind: 'ready'; membership: Membership }

type MembershipValue = {
  view: MembershipView
  /** The call in flight, so a button can show it and refuse a second click. */
  busy: 'checkout' | 'cancel' | null
  /** Why the last action failed, until the next action starts. */
  error: MembershipActionError | null
  checkout: () => Promise<void>
  cancel: () => Promise<void>
  reload: () => Promise<void>
}

/** Exported so tests can render a screen in a chosen plan state. */
export const MembershipContext = createContext<MembershipValue | null>(null)

/** Loads the signed-in user's plan once and shares it, so the pricing cards
 * (or the account card) read one answer instead of each asking the API.
 * @param apiMode Selects the live or the in-memory membership source.
 * @param children Everything that shows or changes the plan.
 */
export function MembershipProvider({
  apiMode,
  children,
}: {
  apiMode: ApiMode
  children: React.ReactNode
}) {
  const { status } = useNavSession()
  const source = useMemo(() => getMembershipSource(apiMode), [apiMode])
  const [view, setView] = useState<MembershipView>({ kind: 'loading' })
  const [busy, setBusy] = useState<MembershipValue['busy']>(null)
  const [error, setError] = useState<MembershipActionError | null>(null)

  const reload = useCallback(async () => {
    try {
      setView({ kind: 'ready', membership: await source.get() })
    } catch (failure) {
      setView(
        membershipActionError(failure) === 'unauthenticated'
          ? { kind: 'signed-out' }
          : { kind: 'unavailable' },
      )
    }
  }, [source])

  useEffect(() => {
    if (status === 'loading') setView({ kind: 'loading' })
    else if (status === 'guest') setView({ kind: 'signed-out' })
    else if (status === 'unavailable') setView({ kind: 'unavailable' })
    else void reload()
  }, [status, reload])

  const run = useCallback(
    async (action: 'checkout' | 'cancel') => {
      setError(null)
      setBusy(action)
      try {
        if (action === 'checkout') await source.checkout()
        else await source.cancel()
        await reload()
      } catch (failure) {
        setError(membershipActionError(failure))
      } finally {
        setBusy(null)
      }
    },
    [source, reload],
  )

  const value = useMemo<MembershipValue>(
    () => ({
      view,
      busy,
      error,
      checkout: () => run('checkout'),
      cancel: () => run('cancel'),
      reload,
    }),
    [view, busy, error, run, reload],
  )
  return <MembershipContext.Provider value={value}>{children}</MembershipContext.Provider>
}

/** Reads the plan state owned by the nearest membership provider.
 * @returns The plan view, the call in flight, the last error and the actions.
 * @throws If rendered outside `MembershipProvider`.
 */
export function useMembership(): MembershipValue {
  const value = useContext(MembershipContext)
  if (!value) throw new Error('Membership components must be inside MembershipProvider')
  return value
}
