'use client'

/** Recessed OLED hardware readout, 12-segment LED meter, and quick snap stops for RotaryDetentKnob. */
import type { ReactElement } from 'react'

const SNAP_STOPS = [0, 0.25, 0.5, 0.75, 1] as const
const LED_SEGMENTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const

export function RotaryReadoutPanel({
  step,
  detents,
  norm,
  theme = 'dark',
  readout,
  stepLabel,
  onSnap,
}: {
  step: number
  detents: number
  norm: number
  theme?: 'dark' | 'light'
  readout: string
  stepLabel: string
  onSnap: (stop: number) => void
}): ReactElement {
  const isLight = theme === 'light'
  const litLeds = Math.round(norm * LED_SEGMENTS.length)
  return (
    <div
      className={`flex w-full max-w-[230px] flex-col gap-3 rounded-2xl border p-4 transition-colors ${
        isLight ? 'border-black/10 bg-[#eceae2]' : 'border-white/10 bg-[#0b0c11]'
      }`}
    >
      <div
        className={`flex items-center justify-between font-mono text-[10px] ${
          isLight ? 'text-[#6a6e7c]' : 'text-[#7a8093]'
        }`}
      >
        <span>{stepLabel}</span>
        <span className={`tabular-nums ${isLight ? 'text-amber-700' : 'text-amber-300'}`}>
          {step} / {Math.round(detents)}
        </span>
      </div>
      <p
        data-knob-readout=""
        className={`font-mono text-2xl font-semibold tracking-tight tabular-nums ${
          isLight ? 'text-[#18181b]' : 'text-white'
        }`}
      >
        {readout}
      </p>
      <div className="grid grid-cols-12 gap-1" aria-hidden="true">
        {LED_SEGMENTS.map((idx) => (
          <span
            key={idx}
            className={`h-2 rounded-[2px] transition-colors duration-100 ${
              idx < litLeds
                ? idx >= 10
                  ? isLight
                    ? 'bg-rose-500'
                    : 'bg-rose-400'
                  : isLight
                    ? 'bg-amber-500'
                    : 'bg-amber-400'
                : isLight
                  ? 'bg-black/[0.08]'
                  : 'bg-white/[0.08]'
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
                ? isLight
                  ? 'border-amber-600/60 bg-amber-500/15 text-amber-800'
                  : 'border-amber-400/70 bg-amber-400/15 text-amber-200'
                : isLight
                  ? 'border-black/10 bg-white/70 text-[#525663] hover:bg-white hover:text-[#18181b]'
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
