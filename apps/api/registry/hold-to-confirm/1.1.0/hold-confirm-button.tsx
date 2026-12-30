'use client'

/**
 * Dual-layer sculpted Hold-to-Confirm button with SVG ring gauge, crisp clip-path
 * color inversion sweep, tactile press compression, and early-release recoil cue.
 */
import type { KeyboardEvent } from 'react'
import type { HoldScenario } from './hold-confirm-audio'

const ACCENTS: Record<
  HoldScenario,
  {
    fillBg: string
    fillText: string
    ringStroke: string
    borderIdle: string
    borderDone: string
  }
> = {
  delete: {
    fillBg: 'bg-rose-600',
    fillText: 'text-white',
    ringStroke: '#fb7185',
    borderIdle: 'border-rose-400/35',
    borderDone: 'border-rose-400/70',
  },
  deploy: {
    fillBg: 'bg-violet-600',
    fillText: 'text-white',
    ringStroke: '#a78bfa',
    borderIdle: 'border-violet-400/35',
    borderDone: 'border-violet-400/70',
  },
  transfer: {
    fillBg: 'bg-emerald-600',
    fillText: 'text-white',
    ringStroke: '#34d399',
    borderIdle: 'border-emerald-400/35',
    borderDone: 'border-emerald-400/70',
  },
}

const CIRCUMFERENCE = 2 * Math.PI * 10

interface HoldButtonProps {
  scenario: HoldScenario
  theme?: 'dark' | 'light'
  pct: number
  holding: boolean
  locked: boolean
  recoilFlash: boolean
  remainingSec: string
  idleLabel: string
  holdingLabel: string
  doneLabel: string
  holdCue: string
  lockedCue: string
  onStart: () => void
  onEnd: () => void
}

export function HoldConfirmButton({
  scenario,
  theme = 'dark',
  pct,
  holding,
  locked,
  recoilFlash,
  remainingSec,
  idleLabel,
  holdingLabel,
  doneLabel,
  holdCue,
  lockedCue,
  onStart,
  onEnd,
}: HoldButtonProps) {
  const isLight = theme === 'light'
  const accent = ACCENTS[scenario]
  const displayPct = locked ? 1 : pct
  const dashOffset = CIRCUMFERENCE * (1 - displayPct)
  const mainLabel = locked ? doneLabel : holding ? holdingLabel : idleLabel
  const rightMeta = locked ? lockedCue : displayPct > 0.01 ? `${remainingSec}s` : holdCue

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      e.preventDefault()
      onStart()
    }
  }

  const onKeyUp = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      onEnd()
    }
  }

  const renderContent = (inverted: boolean) => (
    <span className="flex w-full items-center justify-between gap-3 px-4">
      <span className="flex min-w-0 items-center gap-3">
        <svg viewBox="0 0 24 24" className="size-6 shrink-0" aria-hidden="true">
          <circle
            cx="12"
            cy="12"
            r="10"
            fill="none"
            stroke={
              inverted
                ? 'rgba(255,255,255,0.35)'
                : isLight
                  ? 'rgba(24,24,27,0.14)'
                  : 'rgba(255,255,255,0.14)'
            }
            strokeWidth="2"
          />
          <circle
            cx="12"
            cy="12"
            r="10"
            fill="none"
            stroke={inverted ? '#ffffff' : accent.ringStroke}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            transform="rotate(-90 12 12)"
          />
          {locked ? (
            <path
              d="M8.2 12.4l2.4 2.4 5.2-5.4"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            <circle cx="12" cy="12" r="2.6" fill={inverted ? '#ffffff' : accent.ringStroke} />
          )}
        </svg>
        <span className="truncate text-sm font-semibold">{mainLabel}</span>
      </span>
      <span className="shrink-0 font-mono text-[11px] font-medium tracking-[0.06em] tabular-nums opacity-85">
        {rightMeta}
      </span>
    </span>
  )

  return (
    <button
      type="button"
      data-hold-actuator=""
      aria-pressed={locked}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        onStart()
      }}
      onPointerUp={onEnd}
      onPointerCancel={onEnd}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onContextMenu={(e) => e.preventDefault()}
      style={{
        transform: locked
          ? 'scale(1)'
          : recoilFlash
            ? 'translateX(-4px)'
            : `scale(${(1 - displayPct * 0.025).toFixed(4)})`,
      }}
      className={`relative flex h-[60px] w-full cursor-pointer select-none touch-none items-center overflow-hidden rounded-2xl border transition-[transform,border-color,background-color] duration-100 outline-none ${
        isLight
          ? 'bg-white text-[#18181b] shadow-[0_8px_22px_rgba(24,24,27,0.08)] focus-visible:ring-2 focus-visible:ring-black/40'
          : 'bg-[#171923] text-[#f4f4f6] shadow-[0_8px_24px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.1)] focus-visible:ring-2 focus-visible:ring-white/70'
      } ${locked ? accent.borderDone : accent.borderIdle}`}
    >
      {/* Base resting layer */}
      <span className="relative z-10 flex w-full items-center">{renderContent(false)}</span>

      {/* Razor-sharp clip-path ink sweep layer with inverted contrast */}
      <span
        aria-hidden="true"
        style={{ clipPath: `inset(0 ${((1 - displayPct) * 100).toFixed(2)}% 0 0)` }}
        className={`pointer-events-none absolute inset-0 z-20 flex items-center ${accent.fillBg} ${accent.fillText}`}
      >
        {renderContent(true)}
      </span>
    </button>
  )
}
