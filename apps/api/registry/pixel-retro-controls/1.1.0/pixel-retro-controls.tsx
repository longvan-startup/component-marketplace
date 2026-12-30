'use client'

/**
 * Pixel Retro Controls — Molded handheld console deck with dot-matrix olive LCD,
 * stepped 10-cell XP bar, ribbed SFX slide switch, and concave A/B action keys.
 */
import { useEffect, useRef, useState } from 'react'
import { applyXpDelta, play8BitSfx } from './retro-audio'
import { DEFAULT_RETRO_LABELS, type PixelRetroControlsLabels } from './retro-labels'
import './pixel-retro-controls.css'
import './dmg-controls.css'

export type { PixelRetroControlsLabels } from './retro-labels'

const XP_SEGMENTS = Array.from({ length: 10 }, (_, idx) => idx)
const GRILLE_SLOTS = [0, 1, 2, 3, 4, 5] as const

export function PixelRetroControls({
  initialLevel = 3,
  initialXp = 40,
  autoplayTick,
  theme = 'dark',
  bare = false,
  labels,
}: {
  initialLevel?: number
  initialXp?: number
  accentColor?: string
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<PixelRetroControlsLabels>
}) {
  const m: PixelRetroControlsLabels = { ...DEFAULT_RETRO_LABELS, ...labels }
  const [level, setLevel] = useState(initialLevel)
  const [xp, setXp] = useState(initialXp)
  const [sfxOn, setSfxOn] = useState(true)
  const [justLeveled, setJustLeveled] = useState(false)
  const audioRef = useRef<AudioContext | null>(null)
  const toastRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (toastRef.current) clearTimeout(toastRef.current)
    }
  }, [])

  useEffect(() => {
    if (!autoplayTick) return
    setXp((prev) => {
      const next = applyXpDelta(level, prev, 20)
      if (next.leveledUp) setLevel(next.level)
      return next.xp
    })
  }, [autoplayTick, level])

  const awardXp = (delta: number, soundKind: 'coin' | 'blip') => {
    const next = applyXpDelta(level, xp, delta)
    setLevel(next.level)
    setXp(next.xp)
    if (next.leveledUp) {
      if (sfxOn) play8BitSfx(audioRef, 'levelup')
      setJustLeveled(true)
      if (toastRef.current) clearTimeout(toastRef.current)
      toastRef.current = setTimeout(() => setJustLeveled(false), 1200)
    } else if (sfxOn) {
      play8BitSfx(audioRef, soundKind)
    }
  }

  const filledSegments = Math.round(xp / 10)
  const levelCode = `${m.levelPrefix} ${String(level).padStart(2, '0')}`

  return (
    <section
      aria-label={m.stageLabel}
      data-theme={theme}
      data-bare={bare ? 'true' : 'false'}
      className="dmg-deck flex min-w-0 flex-col"
    >
      <div aria-hidden="true" className="dmg-seam">
        <span className="dmg-ridge w-16" />
        <span className="dmg-ridge w-10" />
      </div>

      <div className="dmg-bezel flex flex-col gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="dmg-led-dot" data-on={sfxOn ? 'true' : 'false'} />
            <span className="text-[9px] font-bold tracking-[0.14em] text-[var(--dmg-bezel-ink)] uppercase">
              PWR
            </span>
          </div>
          <div aria-hidden="true" className="dmg-stripes">
            <span className="dmg-stripe-top" />
            <span className="dmg-stripe-bot" />
          </div>
        </div>

        <div className="dmg-lcd flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-2 text-xs font-black tracking-wide">
            <span>{levelCode}</span>
            <span
              className={
                justLeveled ? 'bg-[var(--dmg-lcd-ink)] px-1.5 text-[var(--dmg-lcd-bg)]' : ''
              }
            >
              {justLeveled ? m.levelUpToast : `${xp} / 100 XP`}
            </span>
          </div>

          <div
            role="progressbar"
            aria-label={levelCode}
            aria-valuenow={xp}
            aria-valuemin={0}
            aria-valuemax={100}
            className="grid grid-cols-10 gap-1 border-2 border-[var(--dmg-lcd-ink)] p-1"
          >
            {XP_SEGMENTS.map((seg) => (
              <span
                key={seg}
                data-on={seg < filledSegments ? 'true' : 'false'}
                className="dmg-cell"
              />
            ))}
          </div>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 px-1">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-[10px] font-extrabold tracking-[0.12em] uppercase">
              {m.switchLabel} / {sfxOn ? m.switchOn : m.switchOff}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={sfxOn}
              aria-label={m.switchLabel}
              onClick={() => {
                const next = !sfxOn
                setSfxOn(next)
                if (next) play8BitSfx(audioRef, 'blip')
              }}
              className="dmg-slide-track focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dmg-shell-ink)]"
            >
              <span className="dmg-slide-thumb" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setLevel(initialLevel)
              setXp(initialXp)
              if (sfxOn) play8BitSfx(audioRef, 'blip')
            }}
            className="dmg-reset-pill w-fit focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dmg-shell-ink)]"
          >
            {m.resetBtn}
          </button>
        </div>

        <div className="flex flex-col items-end gap-5">
          <div className="dmg-action-well">
            <button
              type="button"
              data-tone="amber"
              onClick={() => awardXp(35, 'coin')}
              className="dmg-action-btn focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dmg-shell-ink)]"
            >
              +35
            </button>
            <button
              type="button"
              data-tone="crimson"
              onClick={() => awardXp(20, 'coin')}
              className="dmg-action-btn focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--dmg-shell-ink)]"
            >
              +20
            </button>
          </div>

          <div aria-hidden="true" className="dmg-grille pr-1">
            {GRILLE_SLOTS.map((slot) => (
              <span key={slot} className="dmg-slot" />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
