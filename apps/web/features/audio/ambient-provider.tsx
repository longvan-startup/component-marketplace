'use client'

/**
 * Shared client provider for Luva UI's gentle ambient lounge audio. Starts
 * smoothly on user intent, persists preference in localStorage, pauses on tab
 * hide, and automatically ducks/pauses whenever any component with sound opens.
 */
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { AmbientEngine } from './ambient-engine'

const STORAGE_KEY = 'luva-ambient'

// Module-level singleton keeps Web Audio uninterrupted across `[lang]` route
// remounts during language switches instead of disposing the AudioContext.
let sharedEngine: AmbientEngine | null = null

function getSharedEngine(): AmbientEngine {
  if (!sharedEngine) sharedEngine = new AmbientEngine()
  return sharedEngine
}

interface AmbientContextValue {
  enabled: boolean
  playing: boolean
  suspended: boolean
  toggle: () => void
  suspend: (lockId: string) => () => void
}

const AmbientContext = createContext<AmbientContextValue | null>(null)

/**
 * Provides shared ambient background audio state to the site shell.
 * @param props.children Descendant site tree.
 * @returns Context provider element.
 */
export function AmbientProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false)
  const [playing, setPlaying] = useState(() => sharedEngine?.isPlaying() ?? false)
  const [lockCount, setLockCount] = useState(0)
  const locksRef = useRef<Set<string>>(new Set())
  const enabledRef = useRef(false)
  const playingRef = useRef(sharedEngine?.isPlaying() ?? false)
  const gestureCleanupRef = useRef<(() => void) | null>(null)
  const suspended = lockCount > 0

  const handleEngineState = useCallback((isPlaying: boolean) => {
    playingRef.current = isPlaying
    setPlaying(isPlaying)
    if (isPlaying) {
      gestureCleanupRef.current?.()
      gestureCleanupRef.current = null
    }
  }, [])

  const getEngine = useCallback(() => {
    const engine = getSharedEngine()
    engine.setOnStateChange(handleEngineState)
    return engine
  }, [handleEngineState])

  const syncPlayback = useCallback(() => {
    const shouldPlay = enabledRef.current && locksRef.current.size === 0 && !document.hidden
    if (shouldPlay) {
      getEngine().start()
    } else {
      sharedEngine?.pause()
      playingRef.current = false
      setPlaying(false)
    }
  }, [getEngine])

  useEffect(() => {
    let saved: string | null = null
    try {
      saved = localStorage.getItem(STORAGE_KEY)
    } catch {}
    const wantOn = saved !== 'off'
    enabledRef.current = wantOn
    setEnabled(wantOn)

    if (sharedEngine) {
      sharedEngine.setOnStateChange(handleEngineState)
      const currentlyPlaying = sharedEngine.isPlaying()
      playingRef.current = currentlyPlaying
      setPlaying(currentlyPlaying)
    }

    const onFirstGesture = (e: Event) => {
      const target = e.target instanceof Element ? e.target : null
      if (target?.closest('[data-ambient-toggle]')) return
      if (!enabledRef.current || locksRef.current.size > 0 || document.hidden) return
      getEngine().start()
    }

    const detachGesture = () => {
      window.removeEventListener('pointerdown', onFirstGesture, true)
      window.removeEventListener('click', onFirstGesture, true)
      window.removeEventListener('keydown', onFirstGesture, true)
      window.removeEventListener('touchstart', onFirstGesture, true)
    }
    gestureCleanupRef.current = detachGesture

    const onVisibility = () => syncPlayback()
    window.addEventListener('pointerdown', onFirstGesture, true)
    window.addEventListener('click', onFirstGesture, true)
    window.addEventListener('keydown', onFirstGesture, true)
    window.addEventListener('touchstart', onFirstGesture, true)
    document.addEventListener('visibilitychange', onVisibility)

    // Attempt immediate playback on load; browsers that allow autoplay start right away,
    // while browsers that suspend AudioContext unlock automatically on the first gesture.
    if (wantOn && locksRef.current.size === 0 && !document.hidden) {
      getEngine().start()
    }

    return () => {
      detachGesture()
      gestureCleanupRef.current = null
      document.removeEventListener('visibilitychange', onVisibility)
      sharedEngine?.setOnStateChange(undefined)
    }
  }, [getEngine, handleEngineState, syncPlayback])

  const toggle = useCallback(() => {
    // If enabled on load but still silent because the browser blocked autoplay,
    // clicking the music button unlocks and starts audio instead of muting it.
    if (enabledRef.current && !playingRef.current && locksRef.current.size === 0) {
      getEngine().start()
      return
    }
    const next = !enabledRef.current
    enabledRef.current = next
    setEnabled(next)
    try {
      localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off')
    } catch {}
    syncPlayback()
  }, [getEngine, syncPlayback])

  const suspend = useCallback(
    (lockId: string) => {
      locksRef.current.add(lockId)
      setLockCount(locksRef.current.size)
      syncPlayback()
      return () => {
        locksRef.current.delete(lockId)
        setLockCount(locksRef.current.size)
        syncPlayback()
      }
    },
    [syncPlayback],
  )

  const value = useMemo<AmbientContextValue>(
    () => ({ enabled, playing, suspended, toggle, suspend }),
    [enabled, playing, suspended, toggle, suspend],
  )

  return <AmbientContext.Provider value={value}>{children}</AmbientContext.Provider>
}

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
  const ctx = useContext(AmbientContext)
  useEffect(() => {
    if (!ctx || !active) return
    return ctx.suspend(lockId)
  }, [ctx, active, lockId])
}
