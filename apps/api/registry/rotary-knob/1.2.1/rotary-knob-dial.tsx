'use client'

/**
 * Naked bead-blasted anodized rotary dial with 24-tick radial graduation halo,
 * subtle concave dish, and a single milled vermilion index notch.
 */
import { type KeyboardEvent, type PointerEvent, useEffect, useRef } from 'react'
import './rotary-knob-dial.css'
import {
  buildDialTicks,
  DIAL_TRACK_R,
  describeDialArc,
  MAX_ANGLE_DEG,
  MIN_ANGLE_DEG,
  pointerAngleToNorm,
  polarToSvg,
} from './rotary-knob-math'

interface DialProps {
  angleDeg: number
  norm: number
  detents: number
  label: string
  valueText: string
  disabled?: boolean
  onChangeNorm: (nextNorm: number) => void
}

export function RotaryKnobDial({
  angleDeg,
  norm,
  detents,
  label,
  valueText,
  disabled = false,
  onChangeNorm,
}: DialProps) {
  const dialRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef({ active: false, norm })
  dragRef.current.norm = norm
  const stateRef = useRef({ norm, detents, disabled, onChangeNorm })
  stateRef.current = { norm, detents, disabled, onChangeNorm }

  useEffect(() => {
    const el = dialRef.current
    if (!el) return
    const handleWheel = (e: globalThis.WheelEvent) => {
      const { norm: cur, detents: det, disabled: off, onChangeNorm: emit } = stateRef.current
      if (off) return
      e.preventDefault()
      const step = 1 / Math.max(4, det)
      emit(cur + (e.deltaY < 0 ? step : -step))
    }
    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [])

  const updateFromPointer = (clientX: number, clientY: number) => {
    const el = dialRef.current
    if (!el || stateRef.current.disabled) return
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
    if (disabled) return
    dragRef.current.active = true
    e.currentTarget.setPointerCapture(e.pointerId)
    updateFromPointer(e.clientX, e.clientY)
  }

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active || disabled) return
    updateFromPointer(e.clientX, e.clientY)
  }

  const stopDrag = () => {
    dragRef.current.active = false
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return
    const step = 1 / Math.max(4, detents)
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault()
      onChangeNorm(norm + step)
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault()
      onChangeNorm(norm - step)
    } else if (e.key === 'PageUp') {
      e.preventDefault()
      onChangeNorm(norm + step * 4)
    } else if (e.key === 'PageDown') {
      e.preventDefault()
      onChangeNorm(norm - step * 4)
    } else if (e.key === 'Home') {
      e.preventDefault()
      onChangeNorm(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      onChangeNorm(1)
    }
  }

  const ticks = buildDialTicks(detents, norm)
  const clampedAngle = Math.max(MIN_ANGLE_DEG, Math.min(MAX_ANGLE_DEG, angleDeg))
  const trackPath = describeDialArc(DIAL_TRACK_R, MIN_ANGLE_DEG, MAX_ANGLE_DEG)
  const activeArc = describeDialArc(DIAL_TRACK_R, MIN_ANGLE_DEG, clampedAngle)
  const startDot = polarToSvg(107, MIN_ANGLE_DEG)
  const endDot = polarToSvg(107, MAX_ANGLE_DEG)

  return (
    <div className="rka-dial-stage">
      <div
        ref={dialRef}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-disabled={disabled || undefined}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(norm * 100)}
        aria-valuetext={valueText}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={stopDrag}
        onPointerCancel={stopDrag}
        onKeyDown={onKeyDown}
        className="rka-dial"
      >
        <svg viewBox="0 0 240 240" className="rka-scale" aria-hidden="true">
          <path
            d={trackPath}
            fill="none"
            stroke="var(--rka-track)"
            strokeWidth={1.1}
            strokeLinecap="round"
          />
          {activeArc ? (
            <path
              d={activeArc}
              fill="none"
              stroke="var(--rka-active-arc)"
              strokeWidth={1.35}
              strokeLinecap="round"
            />
          ) : null}
          {ticks.map((t) => (
            <line
              key={t.key}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke={
                t.active
                  ? 'var(--rka-accent)'
                  : t.lit
                    ? 'var(--rka-tick-on)'
                    : 'var(--rka-tick-off)'
              }
              strokeWidth={t.active ? 1.85 : t.major ? 1.35 : 0.9}
              strokeLinecap="round"
            />
          ))}
          <circle cx={startDot.x} cy={startDot.y} r={1.4} fill="var(--rka-end-dot)" />
          <circle cx={endDot.x} cy={endDot.y} r={1.4} fill="var(--rka-end-dot)" />
        </svg>

        <div className="rka-cap-skirt" aria-hidden="true" />
        <div className="rka-cap" aria-hidden="true">
          <div className="rka-dish" />
          <div className="rka-needle-layer" style={{ transform: `rotate(${angleDeg}deg)` }}>
            <span className="rka-needle" />
          </div>
        </div>
      </div>
    </div>
  )
}
