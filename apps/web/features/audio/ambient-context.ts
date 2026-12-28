'use client'

import { createContext, useContext, useEffect } from 'react'

export interface AmbientContextValue {
  enabled: boolean
  playing: boolean
  /** The music should be playing but is still waiting for the network. */
  loading: boolean
  suspended: boolean
  /** 0 to 100. */
  volume: number
  toggle: () => void
  changeVolume: (volume: number) => void
  suspend: (lockId: string) => () => void
}

export const AmbientContext = createContext<AmbientContextValue | null>(null)

/**
 * Reads the shared ambient audio state inside `AmbientProvider`.
 * @returns Ambient music controls and playback flags.
 * @throws Error if called outside `AmbientProvider`.
 */
export function useAmbient(): AmbientContextValue {
  const ctx = useContext(AmbientContext)
  if (!ctx) throw new Error('useAmbient must be used inside AmbientProvider')
  return ctx
}

/**
 * Suspends site ambient music while `active` is true (e.g. an audio component
 * demo is open). Safe no-op when rendered standalone outside `AmbientProvider`.
 * @param active Whether component audio currently owns playback.
 * @param lockId Unique identifier for this audio source.
 */
export function useSuspendAmbient(active: boolean, lockId: string): void {
  const suspend = useContext(AmbientContext)?.suspend
  useEffect(() => {
    if (!suspend || !active) return
    return suspend(lockId)
  }, [suspend, active, lockId])
}
