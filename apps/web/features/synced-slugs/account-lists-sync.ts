'use client'

import { useNavSession } from '@marketplace/web-kit/session/nav-session'
import { useEffect } from 'react'
import { favoritesStore } from '../catalog/use-favorites'
import { joinedStore } from '../community/use-joined-components'

/** Moves favorites and joined groups between the guest and the account list
 * when the session changes. Renders nothing.
 */
export function AccountListsSync() {
  const { user, status } = useNavSession()
  // `null` is a guest; `undefined` means the session is not known yet.
  const userId = user?.id ?? (status === 'loading' ? undefined : null)
  useEffect(() => {
    if (userId === undefined) return
    favoritesStore.setUser(userId)
    joinedStore.setUser(userId)
  }, [userId])
  return null
}
