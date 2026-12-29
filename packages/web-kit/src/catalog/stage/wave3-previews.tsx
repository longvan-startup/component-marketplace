'use client'

/** Bespoke miniature card posters for Wave 3 digital banking and manga components. */
export type Wave3StageSlug =
  'vietqr-transfer-pad' | 'balance-vault-card' | 'manga-spread-reader' | 'manga-volume-shelf'

export function Wave3StagePreview({ slug }: { slug: Wave3StageSlug }) {
  if (slug === 'vietqr-transfer-pad') {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-[#0d0e15] px-5">
        <div className="flex w-full max-w-[186px] flex-col gap-2 rounded-xl border border-white/12 bg-[#161822] p-2.5 shadow-xl">
          <div className="flex items-center justify-between text-[8.5px] font-mono">
            <span className="rounded bg-violet-500/20 px-1.5 py-0.5 text-violet-300">VIETQR</span>
            <span className="font-bold text-white">500,000 VND</span>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {['1', '2', '3', '4', '5', '6'].map((k) => (
              <span
                key={k}
                className="grid h-5 place-items-center rounded bg-white/[0.06] font-mono text-[9px] font-bold text-zinc-200"
              >
                {k}
              </span>
            ))}
          </div>
          <div className="h-4 w-full rounded-md bg-violet-600/90" />
        </div>
      </div>
    )
  }

  if (slug === 'balance-vault-card') {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-[#0d0f16] px-5">
        <div className="flex w-full max-w-[190px] flex-col gap-2 rounded-xl border border-white/12 bg-[#151722] p-3 shadow-xl">
          <div className="flex items-center justify-between font-mono text-[8px] text-zinc-400">
            <span>ACCT ···· 8842</span>
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-emerald-400">VAULT</span>
          </div>
          <p className="font-mono text-sm font-extrabold tracking-tight text-white">42,850,000</p>
          <div className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full">
            <span className="h-full w-[38%] bg-violet-500" />
            <span className="h-full w-[28%] bg-sky-500" />
            <span className="h-full w-[18%] bg-emerald-500" />
            <span className="h-full w-[16%] bg-amber-500" />
          </div>
          <div className="flex justify-between font-mono text-[8px] text-zinc-400">
            <span>Highlands</span>
            <span className="text-zinc-200">-65K</span>
          </div>
        </div>
      </div>
    )
  }

  if (slug === 'manga-spread-reader') {
    return (
      <div className="relative flex h-full w-full items-center justify-center bg-[#101016] px-5">
        <div className="relative grid h-24 w-44 grid-cols-2 overflow-hidden rounded-lg border-2 border-zinc-700 bg-[#f6f4ee] shadow-2xl">
          <div className="flex flex-col gap-1 border-r border-black/15 p-1.5 shadow-[inset_-8px_0_12px_rgba(0,0,0,0.12)]">
            <div className="flex-1 rounded-[2px] border border-zinc-900 bg-violet-100" />
            <div className="h-5 rounded-[2px] bg-zinc-900" />
          </div>
          <div className="flex flex-col gap-1 p-1.5 shadow-[inset_8px_0_12px_rgba(0,0,0,0.12)]">
            <div className="flex-1 rounded-[2px] border border-zinc-900 bg-sky-100" />
            <div className="h-5 rounded-[2px] bg-zinc-900" />
          </div>
          <span
            data-gal-shimmer=""
            className="pointer-events-none absolute inset-y-0 left-1/2 w-10 bg-linear-to-r from-black/15 via-white/70 to-transparent"
          />
        </div>
      </div>
    )
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center gap-2.5 bg-[#0e0f15] px-4">
      {[
        { id: 'v1', bg: 'from-violet-700 to-zinc-950', ch: '118', rot: '-rotate-3' },
        { id: 'v2', bg: 'from-amber-700 to-zinc-950', ch: '049', rot: 'rotate-0 -translate-y-1.5' },
        { id: 'v3', bg: 'from-sky-700 to-zinc-950', ch: '082', rot: 'rotate-3' },
      ].map((v) => (
        <div
          key={v.id}
          data-gal-fade=""
          className={`relative flex h-24 w-14 flex-col justify-between overflow-hidden rounded-l-[2px] rounded-r-lg border border-white/20 bg-linear-to-b p-1.5 shadow-lg ${v.bg} ${v.rot}`}
        >
          <span className="w-fit rounded bg-black/60 px-1 py-0.5 font-mono text-[7px] font-bold text-white">
            {v.ch}
          </span>
          <span className="h-1 w-full rounded-full bg-white/40" />
        </div>
      ))}
    </div>
  )
}
