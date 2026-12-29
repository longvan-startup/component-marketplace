'use client'

/**
 * Monochrome-to-Color Editorial Curtain — Inertial optical divider gliding
 * smoothly between high-contrast silver B&W film grading and true color.
 */
import { type PointerEvent, useCallback, useEffect, useRef, useState } from 'react'
import { createFrameLoop, prefersReducedMotion } from '../_shared/frame-loop'
import { EditorialCoastalArt } from './mono-curtain-art'

export interface MonoColorCurtainLabels {
  stageLabel: string
  badgeBw: string
  badgeColor: string
  handleLabel: string
  snapBw: string
  snapMid: string
  snapColor: string
  hint: string
}

const DEFAULT_LABELS: MonoColorCurtainLabels = {
  stageLabel: 'Monochrome to color editorial reveal curtain',
  badgeBw: 'B&W · SILVER',
  badgeColor: 'TRUE COLOR · PRO',
  handleLabel: 'Drag horizontally to transition between monochrome and color',
  snapBw: '15% B&W',
  snapMid: '50% Split',
  snapColor: '85% Color',
  hint: 'Drag the optical divider or press left / right arrow keys to compare grades',
}

const AUTOPLAY_SNAPS = [15, 85, 50] as const

const DEFAULT_EDITORIAL_IMAGE = '/demo/mono-color-curtain/editorial-scene.jpg'

export function MonoColorCurtain({
  initialPos,
  curtainPos = 50,
  contrast = 116,
  imageUrl = DEFAULT_EDITORIAL_IMAGE,
  imageAlt = 'Coastal concrete pavilion at golden hour',
  autoplayTick,
  theme = 'dark',
  labels,
}: {
  initialPos?: number
  curtainPos?: number
  contrast?: number
  imageUrl?: string
  imageAlt?: string
  autoplayTick?: number
  theme?: 'dark' | 'light'
  labels?: Partial<MonoColorCurtainLabels>
}) {
  const m: MonoColorCurtainLabels = { ...DEFAULT_LABELS, ...labels }
  const light = theme === 'light'
  const effectivePos = initialPos ?? curtainPos
  const [readout, setReadout] = useState(effectivePos)
  const [imgFailed, setImgFailed] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const bwRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<HTMLDivElement>(null)
  const physRef = useRef({ cur: effectivePos, target: effectivePos, dragging: false })
  const loopRef = useRef<{ wake: () => void; sleep: () => void } | null>(null)

  const paint = useCallback((pct: number) => {
    const clamped = Math.max(4, Math.min(96, pct))
    if (bwRef.current) bwRef.current.style.clipPath = `inset(0 ${(100 - clamped).toFixed(2)}% 0 0)`
    if (lineRef.current) lineRef.current.style.left = `${clamped.toFixed(2)}%`
    setReadout(Math.round(clamped))
  }, [])

  const jumpTo = useCallback(
    (next: number) => {
      const clamped = Math.max(4, Math.min(96, next))
      physRef.current.target = clamped
      if (prefersReducedMotion()) {
        physRef.current.cur = clamped
        paint(clamped)
      } else {
        loopRef.current?.wake()
      }
    },
    [paint],
  )

  useEffect(() => {
    jumpTo(effectivePos)
  }, [effectivePos, jumpTo])

  useEffect(() => {
    if (!autoplayTick) return
    const next = AUTOPLAY_SNAPS[(autoplayTick - 1) % AUTOPLAY_SNAPS.length] ?? 50
    jumpTo(next)
  }, [autoplayTick, jumpTo])

  useEffect(() => {
    const loop = createFrameLoop(() => {
      const s = physRef.current
      const diff = s.target - s.cur
      s.cur += diff * (s.dragging ? 0.45 : 0.16)
      if (!s.dragging && Math.abs(diff) < 0.08) {
        s.cur = s.target
        paint(s.cur)
        loop.sleep()
        return
      }
      paint(s.cur)
    })
    loopRef.current = loop
    paint(physRef.current.cur)
    return () => loop.sleep()
  }, [paint])

  const updatePointer = (event: PointerEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect()
    if (!rect) return
    const pct = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 100
    jumpTo(pct)
  }

  const chip = (active: boolean) =>
    `cursor-pointer whitespace-nowrap rounded-full border px-3 py-1.5 font-mono text-[11px] font-medium transition-[background-color,transform] duration-150 active:scale-[0.96] ${
      active
        ? light
          ? 'border-[#18181b] bg-[#18181b] text-white'
          : 'border-[#f4f4f6] bg-[#f4f4f6] text-[#111216]'
        : light
          ? 'border-black/12 bg-black/[0.04] text-[#525663] hover:bg-black/[0.08] hover:text-[#18181b]'
          : 'border-white/15 bg-white/[0.04] text-[#c4c8d4] hover:bg-white/[0.1] hover:text-white'
    }`

  return (
    <section
      aria-label={m.stageLabel}
      className={`flex w-full select-none flex-col items-center gap-4 rounded-[22px] border px-3 py-5 transition-colors duration-200 sm:px-5 sm:py-6 ${
        light
          ? 'border-black/10 bg-[#f7f6f2] text-[#18181b] shadow-[0_20px_48px_rgba(24,24,27,0.09)]'
          : 'border-white/10 bg-[#121318] text-[#f4f4f6] shadow-[0_20px_48px_rgba(0,0,0,0.45)]'
      }`}
    >
      <div
        ref={stageRef}
        role="slider"
        tabIndex={0}
        aria-label={m.handleLabel}
        aria-valuemin={4}
        aria-valuemax={96}
        aria-valuenow={readout}
        onPointerDown={(e) => {
          physRef.current.dragging = true
          e.currentTarget.setPointerCapture(e.pointerId)
          updatePointer(e)
        }}
        onPointerMove={(e) => {
          if (!physRef.current.dragging) return
          updatePointer(e)
        }}
        onPointerUp={() => {
          physRef.current.dragging = false
        }}
        onPointerCancel={() => {
          physRef.current.dragging = false
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') jumpTo(physRef.current.target - 6)
          if (e.key === 'ArrowRight') jumpTo(physRef.current.target + 6)
        }}
        className="relative aspect-[16/10] w-full max-w-[540px] cursor-ew-resize touch-none overflow-hidden rounded-2xl border border-white/12 bg-[#0c0d12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
      >
        <div className="absolute inset-0">
          {!imgFailed && imageUrl ? (
            <img
              src={imageUrl}
              alt={imageAlt}
              draggable={false}
              onError={() => setImgFailed(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <EditorialCoastalArt />
          )}
        </div>
        <div
          ref={bwRef}
          className="absolute inset-0"
          style={{
            clipPath: `inset(0 ${100 - effectivePos}% 0 0)`,
            filter: `grayscale(1) contrast(${contrast}%) brightness(1.02)`,
          }}
        >
          {!imgFailed && imageUrl ? (
            <img
              src={imageUrl}
              alt=""
              aria-hidden="true"
              draggable={false}
              className="h-full w-full object-cover"
            />
          ) : (
            <EditorialCoastalArt />
          )}
        </div>
        <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-md border border-white/15 bg-black/65 px-2 py-0.5 font-mono text-[9.5px] font-semibold tracking-wider text-white">
          {m.badgeBw}
        </span>
        <span className="pointer-events-none absolute right-2.5 top-2.5 rounded-md border border-white/15 bg-black/65 px-2 py-0.5 font-mono text-[9.5px] font-semibold tracking-wider text-amber-200">
          {m.badgeColor}
        </span>
        <div
          ref={lineRef}
          aria-hidden="true"
          style={{ left: `${effectivePos}%` }}
          className="pointer-events-none absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(0,0,0,0.8)]"
        >
          <span className="absolute left-1/2 top-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/50 bg-[#14151b]/90 text-white shadow-[0_6px_18px_rgba(0,0,0,0.55)]">
            <svg
              aria-hidden="true"
              viewBox="0 0 16 16"
              className="size-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 4.5 2.5 8 6 11.5M10 4.5 13.5 8 10 11.5" />
            </svg>
          </span>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
        <button
          type="button"
          data-curtain-snap="15"
          onClick={() => jumpTo(15)}
          className={chip(readout <= 22)}
        >
          {m.snapBw}
        </button>
        <button
          type="button"
          data-curtain-snap="50"
          onClick={() => jumpTo(50)}
          className={chip(readout > 38 && readout < 62)}
        >
          {m.snapMid}
        </button>
        <button
          type="button"
          data-curtain-snap="85"
          onClick={() => jumpTo(85)}
          className={chip(readout >= 78)}
        >
          {m.snapColor}
        </button>
        <span
          className={`rounded-full border px-2.5 py-1 font-mono text-[11px] tabular-nums ${
            light
              ? 'border-black/12 bg-black/[0.04] text-[#525663]'
              : 'border-white/12 bg-white/[0.04] text-[#a5aab8]'
          }`}
        >
          {readout}%
        </span>
      </div>
      <p
        className={`text-center font-mono text-[11px] ${light ? 'text-[#6c707e]' : 'text-[#7c8192]'}`}
      >
        {m.hint}
      </p>
    </section>
  )
}
