/**
 * Background music, the same recording as the web. It pauses in the background
 * and while a component with its own sound is open.
 */
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio'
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
import { AppState } from 'react-native'

import { savePreference } from '../preferences-store'
import { playerLevel, restoredVolume } from './music-volume'

const FADE_MS = 550
const FADE_STEPS = 11
/** A drag passes many levels; only the one it stops at is stored. */
const SAVE_AFTER_MS = 300

/** Demos that make their own sound. */
const AUDIO_DEMOS = new Set([
  'vinyl-sleeve',
  'rotary-knob',
  'tactile-controls',
  'hold-to-confirm',
  'kinetic-otp-vault',
  'spring-file-stack',
  'vernier-ruler',
  'sculpted-buttons',
])

interface Ambient {
  enabled: boolean
  playing: boolean
  suspended: boolean
  /** 0 to 100, kept while the music is off. */
  volume: number
  toggle: () => void
  changeVolume: (volume: number) => void
}
const AmbientContext = createContext<Ambient | null>(null)
/** Apart from the rest, so a volume drag never renders the whole shell again. */
const LockContext = createContext<(locked: boolean) => void>(() => undefined)

export function AmbientProvider({
  initialEnabled,
  initialVolume,
  children,
}: {
  initialEnabled: boolean
  initialVolume: number
  children: ReactNode
}) {
  const player = useAudioPlayer(require('../../../assets/audio/ambient.mp3'))
  const [enabled, setEnabled] = useState(initialEnabled)
  const [volume, setVolume] = useState(initialVolume)
  const [suspended, setLock] = useState(false)
  const [visible, setVisible] = useState(AppState.currentState === 'active')
  const fade = useRef<ReturnType<typeof setInterval>>(undefined)
  const level = useRef(playerLevel(initialVolume))
  const faded = useRef(0)
  const savedVolume = useRef(initialVolume)
  const playing = enabled && !suspended && visible

  useEffect(() => {
    void setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers' }).catch(
      () => undefined,
    )
    const subscription = AppState.addEventListener('change', (state) =>
      setVisible(state === 'active'),
    )
    return () => subscription.remove()
  }, [])

  useEffect(() => {
    clearInterval(fade.current)
    if (!playing) {
      player.pause()
      return
    }
    player.loop = true
    faded.current = 0
    player.volume = 0
    player.play()
    let step = 0
    fade.current = setInterval(() => {
      step += 1
      faded.current = step / FADE_STEPS
      player.volume = level.current * faded.current
      if (step >= FADE_STEPS) clearInterval(fade.current)
    }, FADE_MS / FADE_STEPS)
    return () => clearInterval(fade.current)
  }, [player, playing])

  useEffect(() => {
    level.current = playerLevel(volume)
    player.volume = level.current * faded.current
    if (volume === savedVolume.current) return
    const timer = setTimeout(() => {
      savedVolume.current = volume
      savePreference('volume', String(volume))
    }, SAVE_AFTER_MS)
    return () => clearTimeout(timer)
  }, [player, volume])

  const switchMusic = useCallback((on: boolean) => {
    setEnabled(on)
    savePreference('music', on ? 'on' : 'off')
  }, [])
  const toggle = useCallback(() => {
    if (!enabled) setVolume(restoredVolume)
    switchMusic(!enabled)
  }, [enabled, switchMusic])
  /* dragging to zero turns the music off, dragging up from zero turns it on */
  const changeVolume = useCallback(
    (next: number) => {
      setVolume(next)
      if (next > 0 !== enabled) switchMusic(next > 0)
    },
    [enabled, switchMusic],
  )
  const value = useMemo(
    () => ({ enabled, playing, suspended, volume, toggle, changeVolume }),
    [enabled, playing, suspended, volume, toggle, changeVolume],
  )
  return (
    <LockContext.Provider value={setLock}>
      <AmbientContext.Provider value={value}>{children}</AmbientContext.Provider>
    </LockContext.Provider>
  )
}

export function useAmbient(): Ambient {
  const value = useContext(AmbientContext)
  if (!value) throw new Error('useAmbient needs an AmbientProvider')
  return value
}

/** Holds the music while the open component plays its own sound. */
export function useAmbientLock(slug: string | null): void {
  const setLock = useContext(LockContext)
  const locked = slug !== null && AUDIO_DEMOS.has(slug)
  useEffect(() => {
    setLock(locked)
    return () => setLock(false)
  }, [locked, setLock])
}
