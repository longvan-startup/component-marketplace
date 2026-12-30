'use client'

/**
 * Machined anodized aluminum rotary dial with radial detent tick scale,
 * knurled outer bezel ring, fixed lathe sheen, and hairline vermilion needle.
 */
import { type KeyboardEvent, type PointerEvent, useEffect, useRef } from 'react'
import './rotary-knob-dial.css'
import {
  buildDialTicks,
  DIAL_NUM_R,
  DIAL_SCALE_NUMS,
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
  onChangeNorm: (nextNorm: number) => void
}

export function RotaryKnobDial({
  angleDeg,
  norm,
  detents,
  label,
  valueText,
  onChangeNorm,
}: DialProps) {
  const dialRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef({ active: false, norm })
  dragRef.current.norm = norm
  const stateRef = useRef({ norm, detents, onChangeNorm })
  stateRef.current = { norm, detents, onChangeNorm }

  useEffect(() => {
    const el = dialRef.current
    if (!el) return
    const handleWheel = (e: globalThis.WheelEvent) => {
      e.preventDefault()
      const { norm: cur, detents: det, onChangeNorm: emit } = stateRef.current
      const step = 1 / Math.max(4, det)
      emit(cur + (e.deltaY < 0 ? step : -step))
    }
    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => el.removeEventListener('wheel', handleWheel)
  }, [])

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

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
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

  return (
    <div className="rka-dial-stage">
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
        onKeyDown={onKeyDown}
        className="rka-dial"
      >
        <svg viewBox="0 0 240 240" className="rka-scale" aria-hidden="true">
          <path
            d={trackPath}
            fill="none"
            stroke="var(--rka-track)"
            strokeWidth={1.25}
            strokeLinecap="round"
          />
          {activeArc ? (
            <path
              d={activeArc}
              fill="none"
              stroke="var(--rka-accent)"
              strokeWidth={1.6}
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
              strokeWidth={t.active ? 2 : t.major ? 1.6 : 1.05}
              strokeLinecap="round"
            />
          ))}
          {DIAL_SCALE_NUMS.map((n) => {
            const p = polarToSvg(DIAL_NUM_R, n.deg)
            return (
              <text key={n.text} x={p.x} y={p.y + 3} textAnchor="middle" className="rka-scale-num">
                {n.text}
              </text>
            )
          })}
        </svg>

        <div className="rka-well">
          <div className="rka-rotor" style={{ transform: `rotate(${angleDeg}deg)` }} />
          <div className="rka-rotor-spec" aria-hidden="true" />
          <div className="rka-cap" aria-hidden="true">
            <div className="rka-dish" />
          </div>
          <div
            className="rka-needle-layer"
            style={{ transform: `rotate(${angleDeg}deg)` }}
            aria-hidden="true"
          >
            <span className="rka-needle" />
          </div>
        </div>
      </div>
    </div>
  )
}
