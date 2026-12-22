'use client'

/**
 * Machined anodized aluminum rotary dial with radial detent tick scale,
 * circular twist + wheel + keyboard control, and crisp amber index notch.
 */
import { type KeyboardEvent, type PointerEvent, useRef, type WheelEvent } from 'react'
import { MAX_ANGLE_DEG, MIN_ANGLE_DEG, pointerAngleToNorm } from './rotary-knob-math'

interface DialProps {
  angleDeg: number
  norm: number
  detents: number
  theme?: 'dark' | 'light'
  label: string
  valueText: string
  onChangeNorm: (nextNorm: number) => void
}

const CX = 110
const CY = 110
const R_TICK_OUT = 96
const R_TICK_IN = 87
const R_TICK_MAJ = 82

export function RotaryKnobDial({
  angleDeg,
  norm,
  detents,
  theme = 'dark',
  label,
  valueText,
  onChangeNorm,
}: DialProps) {
  const isLight = theme === 'light'
  const dialRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef({ active: false, norm })
  dragRef.current.norm = norm

  const updateFromPointer = (clientX: number, clientY: number) => {
    const el = dialRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const next = pointerAngleToNorm(
      r.left + r.width / 2,
      r.top + r.height / 2,
      clientX,
      clientY,
      dragRef.current.norm,
    )
    dragRef.current.norm = next
    onChangeNorm(next)
  }

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    dragRef.current.active = true
    e.currentTarget.setPointerCapture(e.pointerId)
    updateFromPointer(e.clientX, e.clientY)
  }

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return
    updateFromPointer(e.clientX, e.clientY)
  }

  const stopDrag = () => {
    dragRef.current.active = false
  }

  const onWheel = (e: WheelEvent<HTMLDivElement>) => {
    e.preventDefault()
    const step = 1 / Math.max(4, detents)
    onChangeNorm(norm + (e.deltaY < 0 ? step : -step))
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = 1 / Math.max(4, detents)
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault()
      onChangeNorm(norm + step)
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault()
      onChangeNorm(norm - step)
    } else if (e.key === 'Home') {
      e.preventDefault()
      onChangeNorm(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      onChangeNorm(1)
    }
  }

  const tickCount = Math.max(8, Math.min(36, Math.round(detents)))
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) => {
    const frac = i / tickCount
    const deg = MIN_ANGLE_DEG + frac * (MAX_ANGLE_DEG - MIN_ANGLE_DEG)
    const rad = ((deg - 90) * Math.PI) / 180
    const major = i === 0 || i === tickCount || i === Math.round(tickCount / 2)
    const rIn = major ? R_TICK_MAJ : R_TICK_IN
    return {
      i,
      x1: CX + Math.cos(rad) * rIn,
      y1: CY + Math.sin(rad) * rIn,
      x2: CX + Math.cos(rad) * R_TICK_OUT,
      y2: CY + Math.sin(rad) * R_TICK_OUT,
      major,
      lit: frac <= norm + 0.001,
    }
  })

  return (
    <div
      ref={dialRef}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(norm * 100)}
      aria-valuetext={valueText}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={stopDrag}
      onPointerCancel={stopDrag}
      onWheel={onWheel}
      onKeyDown={onKeyDown}
      className="relative grid size-[204px] shrink-0 cursor-grab place-items-center rounded-full touch-none outline-none focus-visible:ring-2 focus-visible:ring-amber-400/70 active:cursor-grabbing sm:size-[220px]"
    >
      <svg viewBox="0 0 220 220" className="pointer-events-none absolute inset-0 size-full">
        <title>{label}</title>
        {ticks.map((t) => (
          <line
            key={t.i}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={
              t.lit
                ? t.major
                  ? isLight
                    ? '#d97706'
                    : '#fbbf24'
                  : isLight
                    ? '#f59e0b'
                    : '#f59e0b'
                : isLight
                  ? '#cfd2dc'
                  : '#383b48'
            }
            strokeWidth={t.major ? 2.4 : 1.5}
            strokeLinecap="round"
          />
        ))}
      </svg>

      {/* Recessed bezel collar */}
      <div
        className={`relative grid size-[138px] place-items-center rounded-full border sm:size-[148px] ${
          isLight
            ? 'border-black/10 bg-[#e6e4dc] shadow-[inset_0_3px_10px_rgba(0,0,0,0.14),0_10px_24px_rgba(24,24,27,0.12)]'
            : 'border-white/10 bg-[#0d0e13] shadow-[inset_0_4px_12px_rgba(0,0,0,0.85),0_12px_28px_rgba(0,0,0,0.55)]'
        }`}
      >
        {/* Rotating machined cap */}
        <div
          style={{
            transform: `rotate(${angleDeg}deg)`,
            backgroundImage: isLight
              ? 'conic-gradient(from 210deg, #eff0f3, #d7dae2 24%, #ffffff 48%, #d2d6df 72%, #eff0f3)'
              : 'conic-gradient(from 210deg, #323542, #1e2028 24%, #444859 48%, #1d1f27 72%, #323542)',
          }}
          className={`relative grid size-[118px] place-items-center rounded-full border sm:size-[126px] ${
            isLight
              ? 'border-black/14 shadow-[inset_0_2px_3px_rgba(255,255,255,0.9),0_8px_18px_rgba(24,24,27,0.16)]'
              : 'border-white/18 shadow-[inset_0_2px_3px_rgba(255,255,255,0.22),0_8px_18px_rgba(0,0,0,0.65)]'
          }`}
        >
          {/* Inner matte finger dish */}
          <div
            className={`size-[84px] rounded-full border sm:size-[90px] ${
              isLight
                ? 'border-black/10 bg-linear-to-b from-[#f6f6f8] to-[#e4e6ec] shadow-[inset_0_2px_6px_rgba(0,0,0,0.1)]'
                : 'border-black/55 bg-linear-to-b from-[#23252f] to-[#171820] shadow-[inset_0_3px_8px_rgba(0,0,0,0.65)]'
            }`}
          />
          {/* Precision engraved amber marker */}
          <span
            aria-hidden="true"
            className={`absolute top-[10px] h-5 w-1.5 rounded-full ${
              isLight
                ? 'bg-amber-500 shadow-[0_0_0_1px_rgba(0,0,0,0.12)]'
                : 'bg-amber-400 shadow-[0_0_0_1px_rgba(0,0,0,0.45)]'
            }`}
          />
        </div>
      </div>
    </div>
  )
}
