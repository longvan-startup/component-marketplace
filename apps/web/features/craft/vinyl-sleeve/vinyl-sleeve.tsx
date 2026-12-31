'use client'

/** Frameless audiophile vinyl listening deck with real album art and optional audioUrl playback. */
import './vinyl-sleeve.css'
import './vinyl-shelf.css'
import { prefersReducedMotion } from '@marketplace/web-kit/lib/gsap'
import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { useRuntimeTheme } from '../../demo/runtime-theme'
import { useVinylSpinLoop, type VinylRuntimeState } from './use-vinyl-spin'
import { createVinylAudioEngine, type VinylAudioEngine } from './vinyl-audio'
import { VinylDeckInfo, VinylPlatter, VinylSleeveShelf } from './vinyl-parts'
import { VINYL_ALBUMS, type VinylAlbum } from './vinyl-sleeve-data'

export interface VinylSleevePlayerProps {
  albums?: readonly VinylAlbum[]
  activeId?: string
  defaultActiveId?: string
  rpm?: number
  lift?: number
  initialAlbum?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  className?: string
  onSelectAlbum?: (album: VinylAlbum) => void
  onPlayingChange?: (playing: boolean) => void
}

export function VinylSleevePlayer({
  albums = VINYL_ALBUMS,
  activeId,
  defaultActiveId,
  rpm = 33,
  lift = 32,
  initialAlbum = 0,
  theme,
  bare = false,
  className,
  onSelectAlbum,
  onPlayingChange,
}: VinylSleevePlayerProps) {
  const m = useMessages().craft.vinyl
  const runtimeTheme = useRuntimeTheme()
  const activeTheme = theme ?? runtimeTheme
  const defaultIdx = defaultActiveId
    ? Math.max(
        0,
        albums.findIndex((a) => a.id === defaultActiveId),
      )
    : initialAlbum
  const [innerIdx, setInnerIdx] = useState(defaultIdx)
  const selected = activeId
    ? Math.max(
        0,
        albums.findIndex((a) => a.id === activeId),
      )
    : Math.min(innerIdx, Math.max(0, albums.length - 1))
  const [playing, setPlaying] = useState(true)
  const [swapping, setSwapping] = useState(false)
  const [soundOn, setSoundOn] = useState(true)
  const [audioRunning, setAudioRunning] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const groovesRef = useRef<HTMLDivElement>(null)
  const eqRef = useRef<HTMLDivElement>(null)
  const audioRef = useRef<VinylAudioEngine | null>(null)
  const htmlAudioRef = useRef<HTMLAudioElement | null>(null)
  const swapTimersRef = useRef<ReturnType<typeof setTimeout>[]>([])
  const current = albums[selected] ?? albums[0]
  const currentArt = current?.art ?? 'kyoto'
  const hasRealAudio = Boolean(current?.audioUrl)
  const stateRef = useRef<VinylRuntimeState>({ playing: true, rpm, soundOn: true, art: currentArt })
  stateRef.current = { playing, rpm, soundOn: soundOn && !hasRealAudio, art: currentArt }
  const loopRef = useVinylSpinLoop({ rootRef, groovesRef, eqRef, audioRef, stateRef })

  const clearSwapTimers = useCallback(() => {
    for (const id of swapTimersRef.current) clearTimeout(id)
    swapTimersRef.current = []
    setSwapping(false)
  }, [])

  const startCurrentAudio = () => {
    if (hasRealAudio && htmlAudioRef.current) {
      htmlAudioRef.current.muted = false
      void htmlAudioRef.current
        .play()
        .then(() => setAudioRunning(true))
        .catch(() => {})
      return
    }
    audioRef.current?.playDropTonearm()
    audioRef.current?.sync({ ...stateRef.current, playing: true, soundOn: true })
    audioRef.current?.unlock()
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
    const el = htmlAudioRef.current
    if (hasRealAudio && el) {
      audioRef.current?.sync({ art: currentArt, rpm, playing: false, soundOn: false })
      el.muted = !soundOn
      if (playing && soundOn)
        void el
          .play()
          .then(() => setAudioRunning(true))
          .catch(() => {})
      else el.pause()
      return
    }
    audioRef.current?.sync({ art: currentArt, rpm, playing, soundOn })
  }, [currentArt, hasRealAudio, rpm, playing, soundOn])

  const setPlayingState = (next: boolean) => {
    stateRef.current.playing = next
    setPlaying(next)
    onPlayingChange?.(next)
    if (!prefersReducedMotion()) loopRef.current?.wake()
  }

  const togglePlay = () => {
    clearSwapTimers()
    const next = !playing
    setPlayingState(next)
    if (hasRealAudio && htmlAudioRef.current) {
      if (next && soundOn) void htmlAudioRef.current.play().catch(() => {})
      else htmlAudioRef.current.pause()
      return
    }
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
    const album = albums[idx]
    if (!album) return
    clearSwapTimers()
    if (idx === selected) {
      if (!playing) togglePlay()
      else if (soundOn && !audioRunning) startCurrentAudio()
      return
    }
    onSelectAlbum?.(album)
    setPlayingState(false)
    setSwapping(true)
    audioRef.current?.playLiftTonearm()
    audioRef.current?.sync({ ...stateRef.current, playing: false })
    const tSwap = setTimeout(() => {
      if (album.art) stateRef.current.art = album.art
      if (activeId === undefined) setInnerIdx(idx)
      setSwapping(false)
    }, 320)
    const tDrop = setTimeout(() => {
      stateRef.current = { ...stateRef.current, art: album.art ?? currentArt, playing: true }
      setPlayingState(true)
      if (!album.audioUrl) {
        audioRef.current?.playDropTonearm()
        audioRef.current?.sync({ ...stateRef.current, playing: true })
        audioRef.current?.unlock()
      }
    }, 560)
    swapTimersRef.current = [tSwap, tDrop]
  }

  const toggleSound = () => {
    if (soundOn && playing && !audioRunning) return startCurrentAudio()
    const next = !soundOn
    stateRef.current.soundOn = next && !hasRealAudio
    setSoundOn(next)
    if (hasRealAudio && htmlAudioRef.current) htmlAudioRef.current.muted = !next
    else audioRef.current?.sync({ ...stateRef.current, soundOn: next })
    if (next && stateRef.current.playing) startCurrentAudio()
  }

  if (!current) return null
  return (
    <section
      ref={rootRef}
      data-theme={activeTheme}
      aria-label={m.deckLabel}
      style={{ '--sleeve-lift': `-${lift}px` } as CSSProperties}
      className={className ? `vs-root ${className}` : 'vs-root'}
    >
      {current.audioUrl ? (
        <audio ref={htmlAudioRef} src={current.audioUrl} loop preload="none">
          <track kind="captions" />
        </audio>
      ) : null}
      <div className="vs-stage">
        <VinylPlatter
          groovesRef={groovesRef}
          coreColor={current.coreColor}
          playing={playing}
          swapping={swapping}
        />
        <VinylDeckInfo
          album={current}
          playing={playing}
          soundOn={soundOn}
          audioRunning={audioRunning}
          labels={m}
          eqRef={eqRef}
          onTogglePlay={togglePlay}
          onToggleSound={toggleSound}
        />
      </div>
      {!bare ? (
        <VinylSleeveShelf
          albums={albums}
          selected={selected}
          selectLabel={m.selectAlbum}
          onSelect={selectAlbum}
        />
      ) : null}
    </section>
  )
}
