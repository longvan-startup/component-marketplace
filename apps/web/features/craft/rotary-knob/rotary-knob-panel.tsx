'use client'

/** Recessed OLED hardware readout, 12-segment LED meter, and quick snap stops for RotaryDetentKnob. */
const SNAP_STOPS = [0, 0.25, 0.5, 0.75, 1] as const
const LED_SEGMENTS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as const

export function RotaryReadoutPanel({
  step,
  detents,
  norm,
  readout,
  stepLabel,
  light = false,
  onSnap,
}: {
  step: number
  detents: number
  norm: number
  readout: string
  stepLabel: string
  light?: boolean
  onSnap: (stop: number) => void
}) {
  const litLeds = Math.round(norm * LED_SEGMENTS.length)
  return (
    <div
      className={`flex w-full max-w-[230px] flex-col gap-3 rounded-2xl border p-4 ${
        light ? 'border-black/10 bg-[#faf9f5]' : 'border-white/10 bg-[#0b0c11]'
      }`}
    >
      <div
        className={`flex items-center justify-between font-mono text-[10px] ${
          light ? 'text-[#6c675e]' : 'text-[#7a8093]'
        }`}
      >
        <span>{stepLabel}</span>
        <span
          className={`tabular-nums ${light ? 'font-semibold text-[#b45309]' : 'text-amber-300'}`}
        >
          {step} / {Math.round(detents)}
        </span>
      </div>
      <p
        data-knob-readout=""
        className={`font-mono text-2xl font-semibold tracking-tight tabular-nums ${
          light ? 'text-[#181714]' : 'text-white'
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
                  ? 'bg-rose-500'
                  : light
                    ? 'bg-amber-600'
                    : 'bg-amber-400'
                : light
                  ? 'bg-black/10'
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
                ? light
                  ? 'border-amber-600/70 bg-amber-500/15 font-semibold text-amber-800'
                  : 'border-amber-400/70 bg-amber-400/15 text-amber-200'
                : light
                  ? 'border-black/12 bg-black/[0.03] text-[#4b4740] hover:bg-black/[0.08]'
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
