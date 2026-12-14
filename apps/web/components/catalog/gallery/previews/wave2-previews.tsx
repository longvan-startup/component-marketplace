'use client'

/** Bespoke miniature card posters for Live Order Book and Spring File Stack. */
const ASK_BARS = [82, 56, 34] as const
const BID_BARS = [38, 66, 88] as const

export function Wave2StagePreview({ slug }: { slug: 'live-order-book' | 'spring-file-stack' }) {
  if (slug === 'live-order-book') {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-[#0c0e14] px-5">
        <div className="flex w-full max-w-[186px] flex-col gap-1 rounded-xl border border-white/10 bg-[#12151f] p-2.5 font-mono text-[9px]">
          {ASK_BARS.map((pct, i) => (
            <div key={pct} className="relative flex h-3.5 items-center justify-between px-1.5">
              <span
                className="absolute inset-y-0 right-0 rounded-[2px] bg-rose-500/25"
                style={{ width: `${pct}%` }}
              />
              <span className="relative z-10 text-rose-400">198.{54 - i * 4}</span>
              <span className="relative z-10 text-zinc-400">{(14 + i * 9).toFixed(1)}</span>
            </div>
          ))}
          <div className="my-0.5 flex items-center justify-between rounded bg-white/[0.04] px-1.5 py-0.5 text-[9.5px] font-bold text-emerald-400">
            <span>▲ 198.42</span>
            <span className="text-[8px] font-normal text-zinc-400">2.0 bps</span>
          </div>
          {BID_BARS.map((pct, i) => (
            <div key={pct} className="relative flex h-3.5 items-center justify-between px-1.5">
              <span
                className="absolute inset-y-0 right-0 rounded-[2px] bg-emerald-500/25"
                style={{ width: `${pct}%` }}
              />
              <span className="relative z-10 text-emerald-400">198.{38 - i * 4}</span>
              <span className="relative z-10 text-zinc-400">{(18 + i * 11).toFixed(1)}</span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center bg-[#0f1016]">
      <div className="relative mt-4 h-24 w-36">
        <div
          data-gal-fade=""
          className="absolute inset-x-2 bottom-5 h-16 -rotate-6 rounded-xl border border-sky-300/25 bg-[#122036] shadow-md"
        />
        <div
          data-gal-fade=""
          className="absolute inset-x-1 bottom-2.5 h-16 rotate-4 rounded-xl border border-black/15 bg-[#efeae0] shadow-md"
        />
        <div className="absolute inset-x-0 bottom-0 flex h-16 flex-col justify-between rounded-xl border border-white/15 bg-[#191b26] p-2.5 shadow-xl">
          <span className="w-fit rounded bg-white/10 px-1.5 py-0.5 font-mono text-[8px] text-zinc-200">
            DOC-01
          </span>
          <span className="h-1.5 w-20 rounded-full bg-white/25" />
        </div>
      </div>
    </div>
  )
}
