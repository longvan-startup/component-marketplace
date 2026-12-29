'use client'

/**
 * Shared client provider for Luva UI's gentle ambient lounge audio. Starts
 * smoothly on user intent, persists preference in localStorage, pauses on tab
 * hide, and automatically ducks/pauses whenever any component with sound opens.
 */
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AmbientContext, type AmbientContextValue } from './ambient-context'
import { AmbientEngine, type MusicState } from './ambient-engine'
import {
  readMusicPreferences,
  saveMusicEnabled,
  saveMusicVolume,
  whenPageIsQuiet,
} from './music-preferences'
import { DEFAULT_VOLUME, restoredVolume } from './music-volume'

// Module-level singleton keeps Web Audio uninterrupted across `[lang]` route
// remounts during language switches instead of disposing the AudioContext.
let sharedEngine: AmbientEngine | null = null

function getSharedEngine(): AmbientEngine {
  if (!sharedEngine) sharedEngine = new AmbientEngine()
  return sharedEngine
}

/**
 * Provides shared ambient background audio state to the site shell.
 * @param props.children Descendant site tree.
 * @returns Context provider element.
 */
export function AmbientProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false)
  const [playing, setPlaying] = useState(() => sharedEngine?.isPlaying() ?? false)
  const [loading, setLoading] = useState(false)
  const [volume, setVolume] = useState(DEFAULT_VOLUME)
  const [lockCount, setLockCount] = useState(0)
  const locksRef = useRef<Set<string>>(new Set())
  const enabledRef = useRef(false)
  const volumeRef = useRef(DEFAULT_VOLUME)
  const playingRef = useRef(sharedEngine?.isPlaying() ?? false)
  const gestureCleanupRef = useRef<(() => void) | null>(null)
  const suspended = lockCount > 0

  const handleEngineState = useCallback((state: MusicState) => {
    const isPlaying = state === 'playing'
    playingRef.current = isPlaying
    setPlaying(isPlaying)
    setLoading(state === 'loading')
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
      setLoading(false)
    }
  }, [getEngine])

  const applyVolume = useCallback(
    (next: number) => {
      volumeRef.current = next
      setVolume(next)
      getEngine().setVolume(next)
    },
    [getEngine],
  )

  useEffect(() => {
    const saved = readMusicPreferences()
    const wantOn = saved.enabled
    enabledRef.current = wantOn
    setEnabled(wantOn)
    applyVolume(saved.volume)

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
    const cancelPreload = wantOn ? whenPageIsQuiet(() => getEngine().preload()) : undefined

    return () => {
      cancelPreload?.()
      detachGesture()
      gestureCleanupRef.current = null
      document.removeEventListener('visibilitychange', onVisibility)
      sharedEngine?.setOnStateChange(undefined)
    }
  }, [applyVolume, getEngine, handleEngineState, syncPlayback])

  const switchMusic = useCallback(
    (on: boolean) => {
      enabledRef.current = on
      setEnabled(on)
      saveMusicEnabled(on)
      syncPlayback()
    },
    [syncPlayback],
  )

  const toggle = useCallback(() => {
    // If enabled on load but still silent because the browser blocked autoplay,
    // clicking the music button unlocks and starts audio instead of muting it.
    if (enabledRef.current && !playingRef.current && locksRef.current.size === 0) {
      getEngine().start()
      return
    }
    if (!enabledRef.current) {
      const next = restoredVolume(volumeRef.current)
      applyVolume(next)
      saveMusicVolume(next)
    }
    switchMusic(!enabledRef.current)
  }, [applyVolume, getEngine, switchMusic])

  // Dragging to zero turns the music off, dragging up from zero turns it on.
  const changeVolume = useCallback(
    (next: number) => {
      applyVolume(next)
      saveMusicVolume(next)
      if (next > 0 !== enabledRef.current) switchMusic(next > 0)
    },
    [applyVolume, switchMusic],
  )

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
    () => ({ enabled, playing, loading, suspended, volume, toggle, changeVolume, suspend }),
    [enabled, playing, loading, suspended, volume, toggle, changeVolume, suspend],
  )

  return <AmbientContext.Provider value={value}>{children}</AmbientContext.Provider>
}
