'use client'

/**
 * Tactile Vinyl Sleeve Player inspired by Braun / Dieter Rams hardware.
 * Switching sleeves performs a physical stop -> tonearm lift -> record swap ->
 * tonearm drop sequence backed by 4 distinct RPM-coupled Web Audio vinyl genres.
 */
import { type CSSProperties, useCallback, useEffect, useRef, useState } from 'react'
import { createFrameLoop, prefersReducedMotion } from './frame-loop'
import { createVinylAudioEngine, type VinylAudioEngine } from './vinyl-audio'
import { VinylDeckInfo, VinylPlatter, VinylSleeveShelf } from './vinyl-parts'
import { VINYL_ALBUMS } from './vinyl-sleeve-data'

const DEFAULT_LABELS = {
  pauseNeedle: 'Lift tonearm',
  dropNeedle: 'Drop needle',
  soundOn: 'Vinyl audio: On',
  soundOff: 'Vinyl audio: Off',
  selectAlbum: (name: string) => `Play record ${name}`,
  deckLabel: 'Interactive vinyl turntable',
  hint: 'Hover a sleeve to slide the vinyl · click any sleeve or drop needle for vinyl audio',
}

export function VinylSleevePlayer({ rpm = 33, lift = 24 }: { rpm?: number; lift?: number }) {
  const m = DEFAULT_LABELS
  const [selected, setSelected] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [swapping, setSwapping] = useState(false)
  const [soundOn, setSoundOn] = useState(true)
  const rootRef = useRef<HTMLDivElement>(null)
  const groovesRef = useRef<HTMLDivElement>(null)
  const eqRef = useRef<HTMLDivElement>(null)
  const audioRef = useRef<VinylAudioEngine | null>(null)
  const swapTimersRef = useRef<ReturnType<typeof setTimeout>[]>([])
  const spinRef = useRef({ angle: 0, speed: 0, clock: 0 })
  const stateRef = useRef({
    playing: true,
    rpm: 33,
    soundOn: true,
    art: VINYL_ALBUMS[0]?.art ?? 'kyoto',
  })
  const loopRef = useRef<{ wake: () => void; sleep: () => void } | null>(null)

  const current = VINYL_ALBUMS[selected] ?? VINYL_ALBUMS[0]
  const currentArt = current?.art ?? 'kyoto'
  stateRef.current = { playing, rpm, soundOn, art: currentArt }

  const clearSwapTimers = useCallback(() => {
    for (const id of swapTimersRef.current) clearTimeout(id)
    swapTimersRef.current = []
    setSwapping(false)
  }, [])

  useEffect(() => {
    const engine = createVinylAudioEngine()
    audioRef.current = engine
    return () => {
      clearSwapTimers()
      engine.dispose()
      audioRef.current = null
    }
  }, [clearSwapTimers])

  useEffect(() => {
    audioRef.current?.sync({ art: currentArt, rpm, playing, soundOn })
  }, [currentArt, rpm, playing, soundOn])

  useEffect(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion()) return
    let visible = true
    const loop = createFrameLoop((dt) => {
      const s = stateRef.current
      const sp = spinRef.current
      const clampedDt = Math.min(dt, 0.05)
      sp.speed += ((s.playing ? s.rpm * 2.2 : 0) - sp.speed) * (s.playing ? 0.09 : 0.16)
      sp.angle = (sp.angle + sp.speed * clampedDt) % 360
      sp.clock += clampedDt
      if (groovesRef.current)
        groovesRef.current.style.transform = `rotate(${sp.angle.toFixed(1)}deg)`
      const bars = eqRef.current?.children
      if (bars) {
        for (let i = 0; i < bars.length; i += 1) {
          const bar = bars[i] as HTMLElement | undefined
          if (bar) {
            const h = 4 + Math.abs(Math.sin(sp.clock * 7.5 + i * 1.4)) * 13
            bar.style.height = `${s.playing ? h.toFixed(1) : '3'}px`
          }
        }
      }
      if (!s.playing && sp.speed < 0.25) loop.sleep()
    })
    loopRef.current = loop

    const sync = () => {
      const s = stateRef.current
      const active = visible && !document.hidden
      if (active && (s.playing || spinRef.current.speed > 0.25)) loop.wake()
      else loop.sleep()
      audioRef.current?.sync({ ...s, playing: active && s.playing })
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting)
      sync()
    })
    io.observe(root)
    document.addEventListener('visibilitychange', sync)
    sync()
    return () => {
      loop.sleep()
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  const togglePlay = () => {
    clearSwapTimers()
    const next = !playing
    stateRef.current.playing = next
    setPlaying(next)
    if (!prefersReducedMotion()) loopRef.current?.wake()
    const audio = audioRef.current
    if (!audio) return
    if (next) {
      audio.playDropTonearm()
      audio.sync({ ...stateRef.current, playing: true })
      audio.unlock()
    } else {
      audio.playLiftTonearm()
      audio.sync({ ...stateRef.current, playing: false })
    }
  }

  const selectAlbum = (idx: number) => {
    const album = VINYL_ALBUMS[idx]
    if (!album) return
    clearSwapTimers()
    const audio = audioRef.current
    if (idx === selected && !playing) {
      togglePlay()
      return
    }
    stateRef.current.playing = false
    setPlaying(false)
    setSwapping(true)
    if (!prefersReducedMotion()) loopRef.current?.wake()
    audio?.playLiftTonearm()
    audio?.sync({ ...stateRef.current, playing: false })
    const tSwap = setTimeout(() => {
      stateRef.current.art = album.art
      setSelected(idx)
      setSwapping(false)
    }, 380)
    const tDrop = setTimeout(() => {
      stateRef.current = { ...stateRef.current, art: album.art, playing: true }
      setPlaying(true)
      if (!prefersReducedMotion()) loopRef.current?.wake()
      audio?.playDropTonearm()
      audio?.sync({ ...stateRef.current, art: album.art, playing: true })
      audio?.unlock()
    }, 640)
    swapTimersRef.current = [tSwap, tDrop]
  }

  const toggleSound = () => {
    const next = !soundOn
    stateRef.current.soundOn = next
    setSoundOn(next)
    const audio = audioRef.current
    if (!audio) return
    audio.sync({ ...stateRef.current, soundOn: next })
    if (next && stateRef.current.playing) {
      audio.playDropTonearm()
      audio.unlock()
    }
  }

  if (!current) return null
  return (
    <section
      ref={rootRef}
      aria-label={m.deckLabel}
      style={{ '--sleeve-lift': `-${lift}px` } as CSSProperties}
      className="w-full rounded-[22px] border border-black/10 bg-[#f3efe6] px-5 py-7 text-[#1c1b19] shadow-[0_14px_34px_rgba(28,27,25,0.12)] sm:px-7"
    >
      <div className="flex flex-wrap items-center justify-center gap-8 pb-6">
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
          labels={m}
          eqRef={eqRef}
          onTogglePlay={togglePlay}
          onToggleSound={toggleSound}
        />
      </div>
      <VinylSleeveShelf selected={selected} selectLabel={m.selectAlbum} onSelect={selectAlbum} />
      <p className="mt-4 text-center font-mono text-[11px] text-[#78736a]">{m.hint}</p>
    </section>
  )
}
