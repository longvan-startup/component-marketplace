'use client'

import { type KeyboardEvent, type PointerEvent, useRef } from 'react'
import { clampGainDb, formatGainDb } from './eq-logic'

interface EqFaderColumnProps {
  label: string
  gain: number
  isLight: boolean
  onChange: (nextGain: number) => void
}

/** Single precision vertical hardware fader column (-12dB to +12dB) with center 0dB detent. */
export function EqFaderColumn({ label, gain, isLight, onChange }: EqFaderColumnProps) {
  const trackRef = useRef<HTMLDivElement>(null)
  const draggingRef = useRef(false)

  const updateFromPointer = (clientY: number) => {
    const rect = trackRef.current?.getBoundingClientRect()
    if (!rect || rect.height <= 0) return
    const ratio = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height))
    onChange(clampGainDb(12 - ratio * 24))
  }

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    draggingRef.current = true
    e.currentTarget.setPointerCapture(e.pointerId)
    updateFromPointer(e.clientY)
  }

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return
    updateFromPointer(e.clientY)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
      e.preventDefault()
      onChange(clampGainDb(gain + 1))
    } else if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') {
      e.preventDefault()
      onChange(clampGainDb(gain - 1))
    } else if (e.key === '0') {
      e.preventDefault()
      onChange(0)
    }
  }

  const pct = (12 - clampGainDb(gain)) / 24
  const topPx = 8 + pct * 104
  const mid = 60

  return (
    <div
      className={`flex flex-col items-center gap-2 rounded-2xl border px-1.5 py-3 ${
        isLight ? 'border-black/10 bg-[#f6f6f8]' : 'border-white/10 bg-[#181922]'
      }`}
    >
      <span className="font-mono text-[10.5px] font-extrabold text-[#a78bfa] tabular-nums">
        {formatGainDb(gain)}
      </span>

      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label={`${label} EQ band`}
        aria-valuemin={-12}
        aria-valuemax={12}
        aria-valuenow={gain}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={() => {
          draggingRef.current = false
        }}
        onPointerCancel={() => {
          draggingRef.current = false
        }}
        onKeyDown={onKeyDown}
        className="relative flex h-[120px] w-7 cursor-ns-resize touch-none justify-center outline-none focus-visible:ring-2 focus-visible:ring-[#7c3aed]"
      >
        <span
          aria-hidden="true"
          className={`absolute inset-y-1.5 w-[5px] rounded-full ${
            isLight ? 'bg-black/15' : 'bg-white/15'
          }`}
        />
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-1 top-1/2 h-px ${
            isLight ? 'bg-black/30' : 'bg-white/30'
          }`}
        />
        <span
          aria-hidden="true"
          style={{
            top: `${Math.min(mid, topPx)}px`,
            height: `${Math.abs(topPx - mid)}px`,
          }}
          className="pointer-events-none absolute w-[5px] rounded-full bg-[#7c3aed]"
        />
        <span
          aria-hidden="true"
          style={{ top: `${topPx}px` }}
          className="pointer-events-none absolute left-1/2 h-3.5 w-6 -translate-x-1/2 -translate-y-1/2 rounded-[4px] border border-black/45 bg-linear-to-b from-[#f4f4f5] to-[#a1a1aa] shadow-[0_3px_10px_rgba(0,0,0,0.4)]"
        >
          <span className="absolute inset-x-1 top-1/2 h-[1.5px] -translate-y-1/2 bg-[#18181b]" />
        </span>
      </div>

      <span
        className={`font-mono text-[10px] font-bold ${
          isLight ? 'text-[#52525b]' : 'text-[#8b90a0]'
        }`}
      >
        {label}
      </span>
    </div>
  )
}
