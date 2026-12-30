'use client'

/**
 * Pixel Retro Controls — Zero-PNG stepped-border 8-bit UI kit with tactile
 * press-down pixel buttons, synthesized square-wave SFX, segmented XP bar, and
 * retro hardware toggle switch.
 */
import { useEffect, useRef, useState } from 'react'
import { applyXpDelta, play8BitSfx } from './retro-audio'

export interface PixelRetroControlsLabels {
  stageLabel: string
  heading: string
  levelPrefix: string
  claimBtn: string
  boostBtn: string
  resetBtn: string
  switchLabel: string
  switchOn: string
  switchOff: string
  sfxOn: string
  sfxOff: string
  levelUpToast: string
  hint: string
}

const DEFAULT_LABELS: PixelRetroControlsLabels = {
  stageLabel: '8-bit pixel buttons, segmented XP bar, and retro switch',
  heading: '8-BIT PIXEL CONTROLS · RETRO KIT',
  levelPrefix: 'LVL',
  claimBtn: 'Claim +20 XP',
  boostBtn: 'Bonus +35 XP',
  resetBtn: 'Reset',
  switchLabel: '8-Bit Sound FX',
  switchOn: 'ON',
  switchOff: 'OFF',
  sfxOn: 'SFX: ON',
  sfxOff: 'SFX: OFF',
  levelUpToast: 'LEVEL UP!',
  hint: 'Press the stepped pixel buttons to earn XP and hear authentic square-wave 8-bit blips',
}

const XP_SEGMENTS = Array.from({ length: 10 }, (_, idx) => idx)

export function PixelRetroControls({
  initialLevel = 3,
  initialXp = 40,
  accentColor = '#22c55e',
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
  const m: PixelRetroControlsLabels = { ...DEFAULT_LABELS, ...labels }
  const isLight = theme === 'light'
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
  const borderCol = isLight ? '#18181b' : '#f4f4f6'
  const pixelBtnStyle = (bg: string, fg: string) => ({
    backgroundColor: bg,
    color: fg,
    boxShadow: `inset -3px -3px 0 rgba(0,0,0,0.28), inset 3px 3px 0 rgba(255,255,255,0.22), 0 0 0 2px ${borderCol}`,
  })

  return (
    <section
      aria-label={m.stageLabel}
      className={
        bare
          ? 'flex w-full select-none flex-col gap-5'
          : `mx-auto flex w-full max-w-[540px] select-none flex-col gap-5 rounded-[22px] border p-4 transition-colors duration-200 sm:p-6 ${
              isLight
                ? 'border-black/10 bg-[#fafaf8] text-[#18181b] shadow-[0_20px_48px_rgba(24,24,27,0.1)]'
                : 'border-white/10 bg-[#111218] text-[#f4f4f6] shadow-[0_20px_48px_rgba(0,0,0,0.48)]'
            }`
      }
    >
      {!bare ? (
        <div className="flex items-center justify-between gap-2">
          <p
            className={`font-mono text-[10.5px] tracking-[0.14em] ${isLight ? 'text-[#71717a]' : 'text-[#8b90a0]'}`}
          >
            {m.heading}
          </p>
          <span
            style={{ backgroundColor: accentColor }}
            className="px-2 py-0.5 font-mono text-[10.5px] font-black text-zinc-950"
          >
            {m.levelPrefix} {String(level).padStart(2, '0')}
          </span>
        </div>
      ) : null}

      {/* Stepped 10-block 8-bit XP bar */}
      <div className="space-y-2">
        <div className="flex items-baseline justify-between font-mono text-xs font-bold">
          <span>
            {m.levelPrefix} {String(level).padStart(2, '0')}
          </span>
          <span className={justLeveled ? 'text-amber-400' : 'opacity-80'}>
            {justLeveled ? m.levelUpToast : `${xp} / 100 XP`}
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={xp}
          aria-valuemin={0}
          aria-valuemax={100}
          style={{ boxShadow: `0 0 0 2px ${borderCol}` }}
          className={`grid grid-cols-10 gap-1 p-1.5 ${isLight ? 'bg-zinc-200' : 'bg-zinc-900'}`}
        >
          {XP_SEGMENTS.map((seg) => (
            <span
              key={seg}
              style={{
                backgroundColor:
                  seg < filledSegments
                    ? accentColor
                    : isLight
                      ? 'rgba(24,24,27,0.1)'
                      : 'rgba(255,255,255,0.08)',
              }}
              className="h-5 w-full transition-colors duration-100"
            />
          ))}
        </div>
      </div>

      {/* Stepped 8-bit tactile buttons */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => awardXp(20, 'coin')}
          style={pixelBtnStyle(accentColor, '#09090b')}
          className="cursor-pointer px-4 py-2.5 font-mono text-xs font-black uppercase transition-transform active:translate-y-0.5"
        >
          {m.claimBtn}
        </button>

        <button
          type="button"
          onClick={() => awardXp(35, 'coin')}
          style={pixelBtnStyle('#f59e0b', '#09090b')}
          className="cursor-pointer px-4 py-2.5 font-mono text-xs font-black uppercase transition-transform active:translate-y-0.5"
        >
          {m.boostBtn}
        </button>

        <button
          type="button"
          onClick={() => {
            setLevel(initialLevel)
            setXp(initialXp)
            if (sfxOn) play8BitSfx(audioRef, 'blip')
          }}
          style={pixelBtnStyle(isLight ? '#e4e4e7' : '#27272a', isLight ? '#18181b' : '#f4f4f6')}
          className="cursor-pointer px-3.5 py-2.5 font-mono text-xs font-bold uppercase transition-transform active:translate-y-0.5"
        >
          {m.resetBtn}
        </button>
      </div>

      {/* Retro pixel hardware toggle */}
      <div
        className={`flex items-center justify-between gap-3 border-t pt-4 ${
          isLight ? 'border-black/10' : 'border-white/10'
        }`}
      >
        <span className="font-mono text-xs font-bold">{m.switchLabel}</span>
        <button
          type="button"
          role="switch"
          aria-checked={sfxOn}
          onClick={() => {
            const next = !sfxOn
            setSfxOn(next)
            if (next) play8BitSfx(audioRef, 'blip')
          }}
          style={{ boxShadow: `0 0 0 2px ${borderCol}` }}
          className={`flex w-20 cursor-pointer items-center justify-between p-1 font-mono text-[10.5px] font-black transition-colors ${
            sfxOn
              ? 'bg-emerald-500 text-zinc-950'
              : isLight
                ? 'bg-zinc-300 text-zinc-700'
                : 'bg-zinc-800 text-zinc-400'
          }`}
        >
          {sfxOn ? (
            <>
              <span className="pl-1.5">{m.switchOn}</span>
              <span className="h-5 w-5 bg-zinc-950" />
            </>
          ) : (
            <>
              <span className="h-5 w-5 bg-zinc-500" />
              <span className="pr-1.5">{m.switchOff}</span>
            </>
          )}
        </button>
      </div>

      {!bare ? (
        <p
          className={`text-center font-mono text-[10.5px] ${isLight ? 'text-[#71717a]' : 'text-[#7f8494]'}`}
        >
          {m.hint}
        </p>
      ) : null}
    </section>
  )
}
