/** Moves favorites and joined groups between the phone and the signed-in account. */
import { useEffect } from 'react'
import { AppState } from 'react-native'

import { favoritesStore, joinedStore } from '../../data/synced-slugs/stores'

const STORES = [favoritesStore, joinedStore]

/** @param userId The signed-in user, `null` for a guest, `undefined` while unknown. */
export function useAccountLists(userId: string | null | undefined, apiBaseUrl: string): void {
  useEffect(() => {
    if (userId === undefined) return
    for (const store of STORES) store.setUser(userId, { baseUrl: apiBaseUrl })
  }, [userId, apiBaseUrl])

  /* the app stays open for days, so it looks for changes from the web on return */
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return
      for (const store of STORES) void store.refresh()
    })
    return () => subscription.remove()
  }, [])
}
