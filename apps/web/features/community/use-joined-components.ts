'use client'

/**
 * Persists which Component Community groups the user has joined in localStorage
 * so the far-left Discord server rail stays uncluttered and shows only groups
 * the user actually cares about.
 */
import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'luva-joined-components'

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

export function useJoinedComponents() {
  const [joinedSlugs, setJoinedSlugs] = useState<string[]>([])

  useEffect(() => {
    setJoinedSlugs(readJoined())
  }, [])

  const isJoined = useCallback((slug: string) => joinedSlugs.includes(slug), [joinedSlugs])

  const toggleJoin = useCallback((slug: string) => {
    setJoinedSlugs((prev) => {
      const next = prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug]
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {}
      return next
    })
  }, [])

  return { joinedSlugs, isJoined, toggleJoin }
}
