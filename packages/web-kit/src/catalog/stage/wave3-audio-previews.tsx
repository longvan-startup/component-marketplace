'use client'

/** Bespoke miniature card posters for Wave 3 audio components. */
export type Wave3AudioStageSlug =
  'tactile-volume-slider' | 'studio-eq-mixer' | 'spectrum-audio-player'

const VOL_BARS = [
  { id: 'v1', h: 38, cls: 'bg-emerald-500' },
  { id: 'v2', h: 46, cls: 'bg-emerald-500' },
  { id: 'v3', h: 54, cls: 'bg-emerald-500' },
  { id: 'v4', h: 62, cls: 'bg-violet-500' },
  { id: 'v5', h: 70, cls: 'bg-violet-500' },
  { id: 'v6', h: 78, cls: 'bg-violet-400' },
  { id: 'v7', h: 86, cls: 'bg-amber-400' },
  { id: 'v8', h: 94, cls: 'bg-white/15' },
  { id: 'v9', h: 100, cls: 'bg-white/15' },
] as const

const EQ_POS = [
  { id: 'e1', top: 24 },
  { id: 'e2', top: 38 },
  { id: 'e3', top: 58 },
  { id: 'e4', top: 34 },
  { id: 'e5', top: 28 },
] as const

const SPEC_BARS = [
  { id: 's1', h: 46 },
  { id: 's2', h: 72 },
  { id: 's3', h: 58 },
  { id: 's4', h: 88 },
  { id: 's5', h: 66 },
  { id: 's6', h: 94 },
  { id: 's7', h: 54 },
  { id: 's8', h: 78 },
  { id: 's9', h: 42 },
  { id: 's10', h: 64 },
  { id: 's11', h: 36 },
  { id: 's12', h: 52 },
] as const

export function Wave3AudioStagePreview({ slug }: { slug: Wave3AudioStageSlug }) {
  if (slug === 'tactile-volume-slider') {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-[#0d0e15] px-5">
        <div className="flex w-full max-w-[192px] flex-col gap-2.5 rounded-xl border border-white/12 bg-[#161822] p-3 shadow-xl">
          <div className="flex items-baseline justify-between font-mono">
            <span className="text-lg font-black text-white">74%</span>
            <span className="text-[9px] font-semibold text-emerald-400">-2.6 dB</span>
          </div>
          <div className="flex h-9 items-end gap-1 rounded-lg bg-[#0d0f16] p-1.5">
            {VOL_BARS.map((b) => (
              <span
                key={b.id}
                style={{ height: `${b.h}%` }}
                className={`flex-1 rounded-full ${b.cls}`}
              />
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (slug === 'studio-eq-mixer') {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-[#0d0e15] px-5">
        <div className="flex w-full max-w-[194px] flex-col gap-2 rounded-xl border border-violet-400/25 bg-[#151722] p-2.5 shadow-xl">
          <svg viewBox="0 0 180 28" className="h-6 w-full" aria-hidden="true">
            <path
              d="M0 18 C36 6, 72 24, 112 10 C144 4, 162 12, 180 9"
              fill="none"
              stroke="#a78bfa"
              strokeWidth="2"
            />
          </svg>
          <div className="grid grid-cols-5 gap-1.5">
            {EQ_POS.map((col) => (
              <div
                key={col.id}
                className="relative flex h-12 justify-center rounded-md bg-[#0d0f16]"
              >
                <span className="my-1.5 w-0.5 rounded-full bg-white/15" />
                <span
                  style={{ top: `${col.top}%` }}
                  className="absolute h-2 w-3.5 rounded-[2px] bg-zinc-200 shadow"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center bg-[#0c0d14] px-5">
      <div className="flex h-24 w-full max-w-[196px] items-end gap-1 rounded-xl border border-white/12 bg-[#141621] p-2.5 shadow-xl">
        {SPEC_BARS.map((bar) => (
          <div key={bar.id} className="relative flex h-full flex-1 items-end">
            <span
              style={{ bottom: `${Math.min(98, bar.h + 6)}%` }}
              className="absolute inset-x-0 h-[2px] rounded-full bg-white/90"
            />
            <span
              data-poster-bar=""
              style={{ height: `${bar.h}%` }}
              className="w-full rounded-t-[3px] bg-linear-to-t from-violet-700 via-violet-500 to-violet-300"
            />
          </div>
        ))}
      </div>
    </div>
  )
}
