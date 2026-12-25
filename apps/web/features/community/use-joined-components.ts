'use client'

/**
 * Persists which Component Community groups the user has joined in localStorage
 * for guests and syncs optimistically to `/community/memberships` for
 * authenticated sessions so the Discord server rail stays consistent across devices.
 */
import { useCallback, useEffect, useState } from 'react'
import { fetchJoinedComponentSlugs, setJoinedComponentSlug } from './memberships-api'

const STORAGE_KEY = 'luva-joined-components'

let serverSyncEnabled = false

/** Switches between guest localStorage mode and authenticated server sync. */
export function setJoinedServerSync(enabled: boolean): void {
  serverSyncEnabled = enabled
}

function readJoined(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((item): item is string => typeof item === 'string' && item.length > 0)
  } catch {
    return []
  }
}

function writeJoined(slugs: readonly string[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slugs))
  } catch {}
}

/** Loads the authenticated user's joined community slugs from `/community/memberships`. */
export async function hydrateJoinedFromServer(): Promise<string[]> {
  const res = await fetchJoinedComponentSlugs()
  writeJoined(res.slugs)
  return res.slugs
}

export function useJoinedComponents() {
  const [joinedSlugs, setJoinedSlugs] = useState<string[]>([])

  useEffect(() => {
    setJoinedSlugs(readJoined())
    if (!serverSyncEnabled) return
    let active = true
    void hydrateJoinedFromServer()
      .then((slugs) => {
        if (active) setJoinedSlugs(slugs)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const isJoined = useCallback((slug: string) => joinedSlugs.includes(slug), [joinedSlugs])

  const toggleJoin = useCallback((slug: string) => {
    setJoinedSlugs((prev) => {
      const exists = prev.includes(slug)
      const joined = !exists
      const next = exists ? prev.filter((item) => item !== slug) : [...prev, slug]
      writeJoined(next)

      if (serverSyncEnabled) {
        void setJoinedComponentSlug(slug, joined).catch(() => {
          writeJoined(prev)
          setJoinedSlugs(prev)
        })
      }
      return next
    })
  }, [])

  return { joinedSlugs, isJoined, toggleJoin }
}
