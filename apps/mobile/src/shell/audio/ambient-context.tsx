/**
 * Background music, the web's lounge score rendered to a loop. It pauses in the
 * background and while a component with its own sound is open.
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

/** Loudness of the web's master gain for this recording's peak level. */
const VOLUME = 0.033
const FADE_MS = 550
const FADE_STEPS = 11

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
  toggle: () => void
  setLock: (locked: boolean) => void
}
const AmbientContext = createContext<Ambient | null>(null)

export function AmbientProvider({
  initialEnabled,
  children,
}: {
  initialEnabled: boolean
  children: ReactNode
}) {
  const player = useAudioPlayer(require('../../../assets/audio/ambient.wav'))
  const [enabled, setEnabled] = useState(initialEnabled)
  const [suspended, setLock] = useState(false)
  const [visible, setVisible] = useState(AppState.currentState === 'active')
  const fade = useRef<ReturnType<typeof setInterval>>(undefined)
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
    player.volume = 0
    player.play()
    let step = 0
    fade.current = setInterval(() => {
      step += 1
      player.volume = (VOLUME * step) / FADE_STEPS
      if (step >= FADE_STEPS) clearInterval(fade.current)
    }, FADE_MS / FADE_STEPS)
    return () => clearInterval(fade.current)
  }, [player, playing])

  const toggle = useCallback(() => {
    setEnabled((on) => {
      savePreference('music', on ? 'off' : 'on')
      return !on
    })
  }, [])
  const value = useMemo(
    () => ({ enabled, playing, suspended, toggle, setLock }),
    [enabled, playing, suspended, toggle],
  )
  return <AmbientContext.Provider value={value}>{children}</AmbientContext.Provider>
}

export function useAmbient(): Ambient {
  const value = useContext(AmbientContext)
  if (!value) throw new Error('useAmbient needs an AmbientProvider')
  return value
}

/** Holds the music while the open component plays its own sound. */
export function useAmbientLock(slug: string | null): void {
  const { setLock } = useAmbient()
  const locked = slug !== null && AUDIO_DEMOS.has(slug)
  useEffect(() => {
    setLock(locked)
    return () => setLock(false)
  }, [locked, setLock])
}
