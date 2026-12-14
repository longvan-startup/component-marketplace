'use client'

/** Last three sculpted button variants: Origin Ink Fill, Async Morph, Shutter Roll. */
import { type PointerEvent, useEffect, useRef, useState } from 'react'
import type { ButtonFinish } from './sculpted-button-items'

export function OriginInkButton({
  label,
  finish,
  onClick,
}: {
  label: string
  finish: ButtonFinish
  onClick: () => void
}) {
  const [spot, setSpot] = useState({ x: 50, y: 50, on: false })
  const track = (e: PointerEvent<HTMLButtonElement>, on: boolean) => {
    const r = e.currentTarget.getBoundingClientRect()
    setSpot({
      x: Math.round(((e.clientX - r.left) / Math.max(1, r.width)) * 100),
      y: Math.round(((e.clientY - r.top) / Math.max(1, r.height)) * 100),
      on,
    })
  }
  const dark = finish === 'dark'
  return (
    <button
      type="button"
      onPointerEnter={(e) => track(e, true)}
      onPointerDown={(e) => track(e, true)}
      onPointerLeave={(e) => track(e, false)}
      onClick={onClick}
      className={`relative h-11 w-full cursor-pointer overflow-hidden rounded-xl border px-3.5 text-xs font-semibold transition-colors duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
        dark
          ? spot.on
            ? 'border-white text-[#101116]'
            : 'border-white/18 bg-[#15161f] text-white'
          : spot.on
            ? 'border-[#161513] text-[#faf9f5]'
            : 'border-black/18 bg-[#fbfaf6] text-[#161513]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute size-64 -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          dark ? 'bg-[#f4f4f6]' : 'bg-[#161513]'
        }`}
        style={{
          left: `${spot.x}%`,
          top: `${spot.y}%`,
          transform: `translate(-50%,-50%) scale(${spot.on ? 1.2 : 0})`,
        }}
      />
      <span className="relative z-10">{label}</span>
    </button>
  )
}

export function AsyncMorphButton({
  labels,
  finish,
  onClick,
}: {
  labels: { idle: string; busy: string; done: string }
  finish: ButtonFinish
  onClick: () => void
}) {
  const [phase, setPhase] = useState<'idle' | 'busy' | 'done'>('idle')
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const run = () => {
    if (phase === 'busy') return
    onClick()
    timers.current.forEach(clearTimeout)
    setPhase('busy')
    timers.current = [
      setTimeout(() => setPhase('done'), 850),
      setTimeout(() => setPhase('idle'), 2300),
    ]
  }
  const dark = finish === 'dark'
  return (
    <button
      type="button"
      data-sculpt-async=""
      onClick={run}
      aria-busy={phase === 'busy'}
      className={`inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
        phase === 'done'
          ? 'border-emerald-400/60 bg-emerald-500/18 text-emerald-300'
          : dark
            ? 'border-violet-400/45 bg-violet-600/85 text-white hover:bg-violet-500'
            : 'border-violet-600 bg-violet-600 text-white hover:bg-violet-700'
      }`}
    >
      {phase === 'busy' ? (
        <span
          aria-hidden="true"
          className="size-3.5 animate-spin rounded-full border-2 border-white/30 border-t-white"
        />
      ) : null}
      <span>{phase === 'busy' ? labels.busy : phase === 'done' ? labels.done : labels.idle}</span>
    </button>
  )
}

export function ShutterRollButton({
  label,
  finish,
  onClick,
}: {
  label: string
  finish: ButtonFinish
  onClick: () => void
}) {
  const dark = finish === 'dark'
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative h-11 w-full cursor-pointer overflow-hidden rounded-xl border px-3.5 text-xs font-semibold transition-[border-color,transform] duration-150 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
        dark
          ? 'border-white/18 bg-[#181922] text-white hover:border-white/40'
          : 'border-black/18 bg-[#fbfaf6] text-[#161513] hover:border-black/45'
      }`}
    >
      <span className="relative block h-4 overflow-hidden leading-4">
        <span className="block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full">
          {label}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-full block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full"
        >
          {label} ↗
        </span>
      </span>
    </button>
  )
}
