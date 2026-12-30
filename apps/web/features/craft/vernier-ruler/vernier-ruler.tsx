'use client'

import { createFrameLoop, prefersReducedMotion } from '@marketplace/web-kit/lib/gsap'
/**
 * Tactile Vernier Ruler — Swiss brushed-aluminum precision scale with Gaussian
 * tick magnification, rolling odometer digits, inertial glide, and optional
 * 2ms mechanical click feedback. Sleeps when settled so idle CPU stays 0%.
 */
import { type PointerEvent, useCallback, useEffect, useRef, useState } from 'react'
import { useMessages } from '../../../i18n/client'
import { useRuntimeTheme } from '../../demo/runtime-theme'
import { drawVernierCanvas, playVernierClick } from './vernier-draw'
import { VernierOdometer } from './vernier-odometer'
import {
  clampRulerValue,
  RULER_MAX,
  RULER_MIN,
  RULER_PX_PER_UNIT,
  stepRulerPhysics,
} from './vernier-physics'

export function TactileVernierRuler({
  friction = 90,
  magnify = 14,
  initialValue = 50,
  theme,
  bare = false,
}: {
  friction?: number
  magnify?: number
  initialValue?: number
  theme?: 'dark' | 'light'
  bare?: boolean
}) {
  const m = useMessages().craft.ruler
  const runtimeTheme = useRuntimeTheme()
  const dark = (theme ?? runtimeTheme) === 'dark'
  const startVal = clampRulerValue(initialValue)
  const [displayValue, setDisplayValue] = useState(startVal)
  const [soundOn, setSoundOn] = useState(true)
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const stateRef = useRef({
    value: startVal,
    target: startVal,
    velocity: 0,
    dragging: false,
    lastX: 0,
  })
  const lastTickRef = useRef(startVal)
  const soundRef = useRef(soundOn)
  const audioRef = useRef<AudioContext | null>(null)
  const loopRef = useRef<{ wake: () => void; sleep: () => void } | null>(null)
  const frictionRef = useRef(friction / 100)
  soundRef.current = soundOn
  frictionRef.current = friction / 100

  const draw = useCallback(() => {
    if (!stageRef.current || !canvasRef.current) return
    drawVernierCanvas(stageRef.current, canvasRef.current, stateRef.current.value, magnify, dark)
  }, [magnify, dark])

  useEffect(() => {
    const loop = createFrameLoop(() => {
      const s = stateRef.current
      if (!s.dragging) {
        const next = stepRulerPhysics({
          value: s.value,
          target: s.target,
          velocity: s.velocity,
          friction: frictionRef.current,
        })
        s.value = next.value
        s.target = next.target
        s.velocity = next.velocity
        if (next.settled) loop.sleep()
      }
      const rounded = Math.round(s.value)
      if (rounded !== lastTickRef.current) {
        if (soundRef.current) playVernierClick(audioRef, rounded % 10 === 0)
        lastTickRef.current = rounded
        setDisplayValue(rounded)
      }
      draw()
    })
    loopRef.current = loop
    draw()
    const stage = stageRef.current
    const ro = stage && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(draw) : null
    if (stage && ro) ro.observe(stage)
    return () => {
      loop.sleep()
      ro?.disconnect()
    }
  }, [draw])

  const jumpTo = (next: number) => {
    const clamped = clampRulerValue(next)
    stateRef.current.velocity = 0
    stateRef.current.target = clamped
    if (prefersReducedMotion()) {
      stateRef.current.value = clamped
      lastTickRef.current = clamped
      setDisplayValue(clamped)
      draw()
      return
    }
    loopRef.current?.wake()
  }

  const onDown = (event: PointerEvent<HTMLDivElement>) => {
    stateRef.current.dragging = true
    stateRef.current.velocity = 0
    stateRef.current.lastX = event.clientX
    event.currentTarget.setPointerCapture(event.pointerId)
    loopRef.current?.wake()
  }

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!stateRef.current.dragging) return
    const dx = event.clientX - stateRef.current.lastX
    stateRef.current.lastX = event.clientX
    const delta = -dx / RULER_PX_PER_UNIT
    stateRef.current.velocity = delta
    stateRef.current.target = clampRulerValue(stateRef.current.target + delta)
    stateRef.current.value = stateRef.current.target
  }

  const onUp = () => {
    stateRef.current.dragging = false
    loopRef.current?.wake()
  }

  const presets = [
    { val: 24, label: m.presets.w24 },
    { val: 50, label: m.presets.p50 },
    { val: 85, label: m.presets.p85 },
    { val: 135, label: m.presets.t135 },
  ]
  const chip = (active: boolean) =>
    `cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-[background-color,transform] duration-150 active:scale-[0.96] ${
      active
        ? dark
          ? 'border-white bg-white text-[#121318]'
          : 'border-[#181817] bg-[#181817] text-[#f7f6f2]'
        : dark
          ? 'border-white/14 bg-white/[0.05] text-[#c2c6d4] hover:bg-white/[0.11] hover:text-white'
          : 'border-black/15 bg-[#f7f6f2] text-[#181817] hover:bg-white'
    }`

  return (
    <section
      aria-label={m.dialLabel}
      className={
        bare
          ? 'flex w-full select-none flex-col items-center gap-4'
          : `flex w-full select-none flex-col items-center gap-4 rounded-[22px] border px-3 py-5 transition-colors duration-200 sm:gap-5 sm:px-5 sm:py-7 ${
              dark
                ? 'border-white/10 bg-[#14161c] text-[#f4f4f6] shadow-[0_18px_42px_rgba(0,0,0,0.48)]'
                : 'border-black/12 bg-[#e9e8e3] text-[#181817] shadow-[0_14px_34px_rgba(24,24,23,0.1)]'
            }`
      }
    >
      <VernierOdometer value={displayValue} unit={m.unit} dark={dark} />
      <div
        ref={stageRef}
        role="slider"
        tabIndex={0}
        aria-label={m.dialLabel}
        aria-valuemin={RULER_MIN}
        aria-valuemax={RULER_MAX}
        aria-valuenow={displayValue}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') jumpTo(displayValue + 5)
          if (e.key === 'ArrowLeft') jumpTo(displayValue - 5)
        }}
        onWheel={(e) => {
          e.preventDefault()
          jumpTo(stateRef.current.target + (e.deltaY + e.deltaX) * 0.04)
        }}
        className={`relative h-28 w-full max-w-[540px] cursor-grab touch-none overflow-hidden rounded-2xl border active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d9381e] ${
          dark
            ? 'border-white/12 bg-linear-to-b from-[#1c1f28] to-[#11131a] shadow-[inset_0_2px_8px_rgba(0,0,0,0.65),0_10px_24px_rgba(0,0,0,0.4)]'
            : 'border-black/14 bg-linear-to-b from-[#f7f6f2] to-[#dfddd6] shadow-[inset_0_2px_6px_rgba(255,255,255,0.85),0_10px_24px_rgba(24,24,23,0.08)]'
        }`}
      >
        <canvas ref={canvasRef} className="block h-full w-full" />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 ${
            dark
              ? 'bg-[linear-gradient(90deg,#14161c_0%,transparent_11%,transparent_89%,#14161c_100%)]'
              : 'bg-[linear-gradient(90deg,#e7e5df_0%,transparent_11%,transparent_89%,#e7e5df_100%)]'
          }`}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2.5 left-1/2 top-2.5 w-[2px] -translate-x-1/2 bg-[#d9381e]"
        >
          <span className="absolute -left-1 -top-1 block h-1.5 w-2.5 bg-[#d9381e] [clip-path:polygon(0_0,100%_0,50%_100%)]" />
        </span>
      </div>
      {!bare ? (
        <>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {presets.map((p) => (
              <button
                key={p.val}
                type="button"
                data-ruler-preset=""
                onClick={() => jumpTo(p.val)}
                className={chip(Math.abs(displayValue - p.val) <= 2)}
              >
                {p.label}
              </button>
            ))}
            <button type="button" onClick={() => setSoundOn((s) => !s)} className={chip(soundOn)}>
              {soundOn ? m.soundOn : m.soundOff}
            </button>
          </div>
          <p
            className={`text-center font-mono text-[11px] ${dark ? 'text-[#848a9c]' : 'text-[#71706a]'}`}
          >
            {m.hint}
          </p>
        </>
      ) : null}
    </section>
  )
}
