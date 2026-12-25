'use client'

import { useEffect } from 'react'
import { favoritesStore } from '../catalog/use-favorites'
import { joinedStore } from '../community/use-joined-components'

/** Moves favorites and joined groups between the guest and the account list.
 * @param userId The signed-in user, `null` for a guest, `undefined` while unknown.
 */
export function useAccountLists(userId: string | null | undefined): void {
  useEffect(() => {
    if (userId === undefined) return
    favoritesStore.setUser(userId)
    joinedStore.setUser(userId)
  }, [userId])
}
