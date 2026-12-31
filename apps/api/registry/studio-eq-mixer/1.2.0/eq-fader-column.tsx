'use client'

import { type KeyboardEvent, type PointerEvent, useRef } from 'react'
import { clampGainDb, formatGainDb } from './eq-logic'

interface EqFaderColumnProps {
  label: string
  filterTag: string
  gain: number
  level: number
  playing: boolean
  onChange: (nextGain: number) => void
}

const SCALE_TICKS = [
  { id: 'p12', pct: 0, cls: 'eqm-tick-row eqm-tick-row--major' },
  { id: 'p9', pct: 12.5, cls: 'eqm-tick-row' },
  { id: 'p6', pct: 25, cls: 'eqm-tick-row eqm-tick-row--major' },
  { id: 'p3', pct: 37.5, cls: 'eqm-tick-row' },
  { id: 'z0', pct: 50, cls: 'eqm-tick-row eqm-tick-row--zero' },
  { id: 'n3', pct: 62.5, cls: 'eqm-tick-row' },
  { id: 'n6', pct: 75, cls: 'eqm-tick-row eqm-tick-row--major' },
  { id: 'n9', pct: 87.5, cls: 'eqm-tick-row' },
  { id: 'n12', pct: 100, cls: 'eqm-tick-row eqm-tick-row--major' },
] as const

const LED_SEGMENTS = [7, 6, 5, 4, 3, 2, 1, 0] as const
const TRACK_TRAVEL_PX = 108
const TRACK_PAD_PX = 12
const TRACK_MID_PX = TRACK_PAD_PX + TRACK_TRAVEL_PX / 2

/** Single calibrated console fader column (-12dB to +12dB) with 0dB detent and level LEDs. */
export function EqFaderColumn({
  label,
  filterTag,
  gain,
  level,
  playing,
  onChange,
}: EqFaderColumnProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const draggingRef = useRef(false)

  const updateFromPointer = (clientY: number) => {
    const rect = trackRef.current?.getBoundingClientRect()
    if (!rect || rect.height <= 0) return
    const ratio = Math.max(0, Math.min(1, (clientY - rect.top - TRACK_PAD_PX) / TRACK_TRAVEL_PX))
    onChange(clampGainDb(12 - ratio * 24))
  }

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    updateFromPointer(e.clientY)
  }

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (draggingRef.current) updateFromPointer(e.clientY)
  }

  const stopDrag = () => {
    draggingRef.current = false
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 3 : 1
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      e.preventDefault()
      onChange(clampGainDb(gain + step))
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      e.preventDefault()
      onChange(clampGainDb(gain - step))
    } else if (e.key === 'Home') {
      e.preventDefault()
      onChange(-12)
    } else if (e.key === 'End') {
      e.preventDefault()
      onChange(12)
    } else if (e.key === '0') {
      e.preventDefault()
      onChange(0)
    }
  }

  const safeGain = clampGainDb(gain)
  const knobTopPx = TRACK_PAD_PX + ((12 - safeGain) / 24) * TRACK_TRAVEL_PX
  const state = safeGain > 0 ? 'boost' : safeGain < 0 ? 'cut' : 'flat'
  const mod = state === 'flat' ? '' : `--${state}`
  const litCount = playing ? Math.round(Math.max(0, Math.min(1, level)) * LED_SEGMENTS.length) : 0

  return (
    <div className="eqm-channel">
      <div className="eqm-readout-row">
        <span
          aria-hidden="true"
          className={mod ? `eqm-band-led eqm-band-led${mod}` : 'eqm-band-led'}
        />
        <span className={mod ? `eqm-db-readout eqm-db-readout${mod}` : 'eqm-db-readout'}>
          {formatGainDb(safeGain)}
        </span>
      </div>

      <div className="eqm-fader-bay">
        <div
          ref={trackRef}
          role="slider"
          tabIndex={0}
          aria-label={`${label} EQ band`}
          aria-valuemin={-12}
          aria-valuemax={12}
          aria-valuenow={safeGain}
          aria-valuetext={formatGainDb(safeGain)}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={stopDrag}
          onPointerCancel={stopDrag}
          onDoubleClick={() => onChange(0)}
          onKeyDown={onKeyDown}
          className="eqm-fader-hit"
        >
          <div className="eqm-scale-ticks" aria-hidden="true">
            {SCALE_TICKS.map((t) => (
              <span
                key={t.id}
                style={{ top: `${TRACK_PAD_PX + (t.pct / 100) * TRACK_TRAVEL_PX}px` }}
                className={t.cls}
              />
            ))}
          </div>
          <span aria-hidden="true" className="eqm-slot-groove" />
          <span aria-hidden="true" className="eqm-slot-detent" />
          <span
            aria-hidden="true"
            style={{
              top: `${Math.min(TRACK_MID_PX, knobTopPx)}px`,
              height: `${Math.abs(knobTopPx - TRACK_MID_PX)}px`,
            }}
            className={mod ? `eqm-slot-fill eqm-slot-fill${mod}` : 'eqm-slot-fill'}
          />
          <span
            aria-hidden="true"
            style={{ top: `${knobTopPx}px` }}
            className={mod ? `eqm-cap eqm-cap${mod}` : 'eqm-cap'}
          >
            <span className="eqm-cap-slit" />
          </span>
        </div>

        <div className="eqm-meter" aria-hidden="true">
          {LED_SEGMENTS.map((seg) => (
            <span
              key={seg}
              className={
                seg < litCount
                  ? `eqm-meter-seg eqm-meter-seg--${seg >= 5 ? 'amber' : 'emerald'}`
                  : 'eqm-meter-seg'
              }
            />
          ))}
        </div>
      </div>

      <div className="eqm-band-meta">
        <span className="eqm-band-freq">{label}</span>
        <span className="eqm-band-tag">{filterTag}</span>
      </div>
    </div>
  )
}
