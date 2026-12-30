'use client'

import { prefersReducedMotion } from '@marketplace/web-kit/lib/gsap'
/**
 * Tactile Vinyl Sleeve Player inspired by Braun / Dieter Rams hardware.
 * Auto-starts Web Audio on popup open when permitted and unlocks seamlessly
 * on the first gesture inside strict mobile/sandboxed browsers.
 */
import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { useRuntimeTheme } from '../../demo/runtime-theme'
import { useVinylSpinLoop, type VinylRuntimeState } from './use-vinyl-spin'
import { createVinylAudioEngine, type VinylAudioEngine } from './vinyl-audio'
import { VinylDeckInfo, VinylPlatter, VinylSleeveShelf } from './vinyl-parts'
import { VINYL_ALBUMS } from './vinyl-sleeve-data'

export function VinylSleevePlayer({
  rpm = 33,
  lift = 24,
  initialAlbum = 0,
  theme,
  bare = false,
}: {
  rpm?: number
  lift?: number
  initialAlbum?: number
  theme?: 'dark' | 'light'
  bare?: boolean
}) {
  const m = useMessages().craft.vinyl
  const runtimeTheme = useRuntimeTheme()
  const dark = (theme ?? runtimeTheme) === 'dark'
  const [selected, setSelected] = useState(initialAlbum)
  const [playing, setPlaying] = useState(true)
  const [swapping, setSwapping] = useState(false)
  const [soundOn, setSoundOn] = useState(true)
  const [audioRunning, setAudioRunning] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const groovesRef = useRef<HTMLDivElement>(null)
  const eqRef = useRef<HTMLDivElement>(null)
  const audioRef = useRef<VinylAudioEngine | null>(null)
  const swapTimersRef = useRef<ReturnType<typeof setTimeout>[]>([])

  const current = VINYL_ALBUMS[selected] ?? VINYL_ALBUMS[0]
  const currentArt = current?.art ?? 'kyoto'
  const stateRef = useRef<VinylRuntimeState>({
    playing: true,
    rpm: 33,
    soundOn: true,
    art: currentArt,
  })
  stateRef.current = { playing, rpm, soundOn, art: currentArt }

  const loopRef = useVinylSpinLoop({ rootRef, groovesRef, eqRef, audioRef, stateRef })

  const clearSwapTimers = useCallback(() => {
    for (const id of swapTimersRef.current) clearTimeout(id)
    swapTimersRef.current = []
    setSwapping(false)
  }, [])

  const startCurrentAudio = () => {
    const audio = audioRef.current
    if (!audio) return
    audio.playDropTonearm()
    audio.sync({ ...stateRef.current, playing: true, soundOn: true })
    audio.unlock()
  }

  useEffect(() => {
    const engine = createVinylAudioEngine({ onRunningChange: setAudioRunning })
    audioRef.current = engine
    engine.sync(stateRef.current)
    engine.unlock()
    const unlockOnGesture = () => {
      if (!stateRef.current.playing || !stateRef.current.soundOn || engine.isRunning()) return
      engine.sync(stateRef.current)
      engine.unlock()
    }
    window.addEventListener('pointerdown', unlockOnGesture, { passive: true })
    window.addEventListener('keydown', unlockOnGesture, { passive: true })
    return () => {
      window.removeEventListener('pointerdown', unlockOnGesture)
      window.removeEventListener('keydown', unlockOnGesture)
      clearSwapTimers()
      engine.dispose()
      audioRef.current = null
    }
  }, [clearSwapTimers])

  useEffect(() => {
    audioRef.current?.sync({ art: currentArt, rpm, playing, soundOn })
  }, [currentArt, rpm, playing, soundOn])

  const togglePlay = () => {
    clearSwapTimers()
    const next = !playing
    stateRef.current.playing = next
    setPlaying(next)
    if (!prefersReducedMotion()) loopRef.current?.wake()
    if (next) {
      audioRef.current?.playDropTonearm()
      audioRef.current?.sync({ ...stateRef.current, playing: true })
      audioRef.current?.unlock()
    } else {
      audioRef.current?.playLiftTonearm()
      audioRef.current?.sync({ ...stateRef.current, playing: false })
    }
  }

  const selectAlbum = (idx: number) => {
    const album = VINYL_ALBUMS[idx]
    if (!album) return
    clearSwapTimers()
    if (idx === selected) {
      if (!playing) togglePlay()
      else if (soundOn && !audioRef.current?.isRunning()) startCurrentAudio()
      return
    }
    stateRef.current.playing = false
    setPlaying(false)
    setSwapping(true)
    if (!prefersReducedMotion()) loopRef.current?.wake()
    audioRef.current?.playLiftTonearm()
    audioRef.current?.sync({ ...stateRef.current, playing: false })
    const tSwap = setTimeout(() => {
      stateRef.current.art = album.art
      setSelected(idx)
      setSwapping(false)
    }, 380)
    const tDrop = setTimeout(() => {
      stateRef.current = { ...stateRef.current, art: album.art, playing: true }
      setPlaying(true)
      if (!prefersReducedMotion()) loopRef.current?.wake()
      audioRef.current?.playDropTonearm()
      audioRef.current?.sync({ ...stateRef.current, art: album.art, playing: true })
      audioRef.current?.unlock()
    }, 640)
    swapTimersRef.current = [tSwap, tDrop]
  }

  const toggleSound = () => {
    if (soundOn && playing && audioRef.current && !audioRef.current.isRunning()) {
      startCurrentAudio()
      return
    }
    const next = !soundOn
    stateRef.current.soundOn = next
    setSoundOn(next)
    audioRef.current?.sync({ ...stateRef.current, soundOn: next })
    if (next && stateRef.current.playing) startCurrentAudio()
  }

  if (!current) return null
  return (
    <section
      ref={rootRef}
      aria-label={m.deckLabel}
      style={{ '--sleeve-lift': `-${lift}px` } as CSSProperties}
      className={
        bare
          ? 'w-full transition-colors duration-200'
          : `w-full rounded-[22px] border px-3.5 py-5 transition-colors duration-200 sm:px-7 sm:py-7 ${
              dark
                ? 'border-white/10 bg-[#15161c] text-[#f4f4f6] shadow-[0_18px_42px_rgba(0,0,0,0.48)]'
                : 'border-black/10 bg-[#f3efe6] text-[#1c1b19] shadow-[0_14px_34px_rgba(28,27,25,0.12)]'
            }`
      }
    >
      <div className="flex flex-wrap items-center justify-center gap-4 pb-4 sm:gap-8 sm:pb-6">
        <VinylPlatter
          groovesRef={groovesRef}
          coreColor={current.coreColor}
          playing={playing}
          swapping={swapping}
          dark={dark}
        />
        <VinylDeckInfo
          album={current}
          playing={playing}
          soundOn={soundOn}
          audioRunning={audioRunning}
          dark={dark}
          labels={m}
          eqRef={eqRef}
          onTogglePlay={togglePlay}
          onToggleSound={toggleSound}
        />
      </div>
      <VinylSleeveShelf
        selected={selected}
        dark={dark}
        selectLabel={m.selectAlbum}
        onSelect={selectAlbum}
      />
      {!bare ? (
        <p
          className={`mt-3.5 text-center font-mono text-[11px] sm:mt-4 ${dark ? 'text-[#848a9c]' : 'text-[#78736a]'}`}
        >
          {m.hint}
        </p>
      ) : null}
    </section>
  )
}
