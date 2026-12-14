'use client'

/** Bespoke miniature card posters for Rotary Detent Knob and Hold-to-Confirm Detent. */
const KNOB_TICKS = Array.from({ length: 13 }, (_, i) => {
  const deg = -135 + (i / 12) * 270
  const rad = ((deg - 90) * Math.PI) / 180
  return {
    i,
    x1: 56 + Math.cos(rad) * 39,
    y1: 56 + Math.sin(rad) * 39,
    x2: 56 + Math.cos(rad) * 46,
    y2: 56 + Math.sin(rad) * 46,
    lit: i <= 8,
  }
})

export function Wave1HardwarePreview({
  slug,
}: {
  slug: 'rotary-knob' | 'hold-to-confirm' | 'sculpted-buttons'
}) {
  if (slug === 'sculpted-buttons') {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-[#0f1016] px-5">
        <div className="grid w-full max-w-[180px] grid-cols-2 gap-2">
          <span className="grid h-8 place-items-center rounded-lg border border-white/18 bg-linear-to-b from-[#2b2e3a] to-[#1b1d26] font-mono text-[9.5px] font-semibold text-white shadow-[0_3px_0_#06070b]">
            CNC
          </span>
          <span className="grid h-8 place-items-center rounded-lg border border-violet-400/60 bg-violet-600/80 font-mono text-[9.5px] font-semibold text-white">
            DEPLOY
          </span>
          <span className="relative grid h-8 place-items-center overflow-hidden rounded-lg border border-white/18 bg-[#151620] font-mono text-[9.5px] text-zinc-200">
            <span
              data-gal-shimmer=""
              className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-linear-to-r from-transparent via-violet-300/35 to-transparent"
            />
            BEAM
          </span>
          <span className="grid h-8 place-items-center rounded-lg border border-white/25 bg-[#f4f4f6] font-mono text-[9.5px] font-bold text-[#101116]">
            ROLL ↗
          </span>
        </div>
      </div>
    )
  }

  if (slug === 'rotary-knob') {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-[#0f1016]">
        <div className="relative grid size-28 place-items-center">
          <svg viewBox="0 0 112 112" className="absolute inset-0 size-full" aria-hidden="true">
            {KNOB_TICKS.map((t) => (
              <line
                key={t.i}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                stroke={t.lit ? '#f59e0b' : '#323644'}
                strokeWidth={t.i % 6 === 0 ? 2.2 : 1.5}
                strokeLinecap="round"
              />
            ))}
          </svg>
          <div
            data-gal-spin=""
            style={{
              backgroundImage:
                'conic-gradient(from 210deg, #323542, #1b1d25 28%, #474c5e 52%, #1d1f28 78%, #323542)',
            }}
            className="relative grid size-16 place-items-center rounded-full border border-white/18 shadow-[0_8px_18px_rgba(0,0,0,0.65)]"
          >
            <span className="size-10 rounded-full border border-black/50 bg-[#181a22]" />
            <span className="absolute top-1.5 h-3 w-1 rounded-full bg-amber-400" />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center bg-[#0f1016] px-6">
      <div className="relative flex h-11 w-full max-w-[196px] items-center overflow-hidden rounded-xl border border-rose-400/45 bg-[#181a24] shadow-[0_10px_24px_rgba(0,0,0,0.45)]">
        <div className="absolute inset-y-0 left-0 w-[64%] bg-rose-600/90" />
        <span
          data-gal-shimmer=""
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-transparent via-white/25 to-transparent"
        />
        <div className="relative z-10 flex w-full items-center justify-between px-3 font-mono text-[10px] font-semibold text-white">
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full border border-white/80 bg-white/30" />
            HOLD TO CONFIRM
          </span>
          <span className="opacity-85">64%</span>
        </div>
      </div>
    </div>
  )
}
