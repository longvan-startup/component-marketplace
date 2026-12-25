'use client'

/**
 * Component groups the user has joined: localStorage for guests,
 * `/community/memberships` for a signed-in user. The sync rules live in
 * `../synced-slugs/synced-slugs.ts`.
 */
import { useCallback, useSyncExternalStore } from 'react'
import { createSyncedSlugs } from '../synced-slugs/synced-slugs'
import { fetchJoinedComponentSlugs, setJoinedComponentSlug } from './memberships-api'

const EMPTY_SLUGS: readonly string[] = []

export const joinedStore = createSyncedSlugs({
  storageKey: 'luva-joined-components',
  fetchSlugs: async () => (await fetchJoinedComponentSlugs()).slugs,
  saveSlug: setJoinedComponentSlug,
})

const getServerSnapshot = (): readonly string[] => EMPTY_SLUGS

export function useJoinedComponents() {
  const joinedSlugs = useSyncExternalStore(
    joinedStore.subscribe,
    joinedStore.read,
    getServerSnapshot,
  )
  const isJoined = useCallback((slug: string) => joinedSlugs.includes(slug), [joinedSlugs])

  return { joinedSlugs, isJoined, toggleJoin: joinedStore.toggle }
}
