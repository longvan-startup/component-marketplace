'use client'

/** Recessed OLED hardware readout, 12-segment LED meter, and quick snap stops for RotaryDetentKnob. */
import type { ReactElement } from 'react'

const SNAP_STOPS = [0, 0.25, 0.5, 0.75, 1] as const
const LED_SEGMENTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const

export function RotaryReadoutPanel({
  step,
  detents,
  norm,
  readout,
  stepLabel,
  onSnap,
}: {
  step: number
  detents: number
  norm: number
  readout: string
  stepLabel: string
  onSnap: (stop: number) => void
}): ReactElement {
  const litLeds = Math.round(norm * LED_SEGMENTS.length)
  return (
    <div className="flex w-full max-w-[230px] flex-col gap-3 rounded-2xl border border-white/10 bg-[#0b0c11] p-4">
      <div className="flex items-center justify-between font-mono text-[10px] text-[#7a8093]">
        <span>{stepLabel}</span>
        <span className="tabular-nums text-amber-300">
          {step} / {Math.round(detents)}
        </span>
      </div>
      <p
        data-knob-readout=""
        className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-white"
      >
        {readout}
      </p>
      <div className="grid grid-cols-12 gap-1" aria-hidden="true">
        {LED_SEGMENTS.map((idx) => (
          <span
            key={idx}
            className={`h-2 rounded-[2px] transition-colors duration-100 ${
              idx < litLeds ? (idx >= 10 ? 'bg-rose-400' : 'bg-amber-400') : 'bg-white/[0.08]'
            }`}
          />
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5 pt-1">
        {SNAP_STOPS.map((stop) => (
          <button
            key={stop}
            type="button"
            data-knob-snap={Math.round(stop * 100)}
            onClick={() => onSnap(stop)}
            className={`flex-1 cursor-pointer rounded-md border py-1 font-mono text-[10px] tabular-nums transition-colors ${
              Math.abs(norm - stop) < 0.03
                ? 'border-amber-400/70 bg-amber-400/15 text-amber-200'
                : 'border-white/10 bg-white/[0.03] text-[#9aa0b2] hover:bg-white/[0.08] hover:text-white'
            }`}
          >
            {Math.round(stop * 100)}
          </button>
        ))}
      </div>
    </div>
  )
}
