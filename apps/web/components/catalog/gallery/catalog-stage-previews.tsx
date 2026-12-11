'use client'

/**
 * Bespoke dark-studio miniature previews for catalog items that do not have a
 * dedicated full-screen poster. Upper-weighted framing leaves room for the
 * full-bleed card's bottom glass dock.
 */
export function ShimmerPreview() {
  return (
    <div className="flex h-full w-full flex-col justify-center gap-3 bg-[radial-gradient(circle_at_50%_20%,rgba(124,58,237,0.24),#090812_74%)] px-6 pb-24 pt-12">
      <div className="relative overflow-hidden rounded-xl border border-white/12 bg-zinc-900/95 p-3.5 shadow-inner">
        <div className="flex items-center gap-3">
          <span className="size-9 shrink-0 rounded-xl bg-white/12" />
          <div className="flex flex-1 flex-col gap-2">
            <span className="h-2.5 w-3/4 rounded-full bg-white/20" />
            <span className="h-2 w-1/2 rounded-full bg-white/10" />
          </div>
        </div>
        <div className="mt-3 h-7 w-full rounded-lg bg-white/8" />
        <span
          data-gal-shimmer=""
          className="pointer-events-none absolute inset-y-0 left-0 w-2/5 bg-linear-to-r from-transparent via-violet-300/45 to-transparent"
        />
      </div>
      <div className="relative h-2.5 w-3/4 overflow-hidden rounded-full bg-white/12">
        <span
          data-gal-shimmer=""
          className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-linear-to-r from-transparent via-white/35 to-transparent"
        />
      </div>
    </div>
  )
}

export function FadeListPreview() {
  return (
    <div className="flex h-full w-full items-center justify-center gap-3 bg-[radial-gradient(circle_at_35%_25%,rgba(139,92,246,0.3),#090812_74%)] pb-24 pt-12">
      {[
        { h: 'h-16', rot: '-rotate-6', tone: 'border-white/15 bg-violet-500/25' },
        {
          h: 'h-22',
          rot: 'rotate-0',
          tone: 'border-violet-300/50 bg-violet-500/45 shadow-[0_0_26px_rgba(139,92,246,0.4)]',
        },
        { h: 'h-16', rot: 'rotate-6', tone: 'border-white/15 bg-violet-500/22' },
      ].map((tile, idx) => (
        <span
          key={tile.rot}
          data-gal-fade=""
          className={`flex w-13 flex-col justify-end gap-1.5 rounded-xl border p-2 ${tile.h} ${tile.rot} ${tile.tone}`}
        >
          <span className="h-1.5 w-full rounded-full bg-white/50" />
          <span className={`h-1.5 rounded-full bg-white/25 ${idx === 1 ? 'w-3/4' : 'w-1/2'}`} />
        </span>
      ))}
    </div>
  )
}

export function BadgeRowPreview() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2.5 bg-[radial-gradient(circle_at_55%_25%,rgba(16,185,129,0.2),#090812_72%)] px-6 pb-24 pt-12">
      <div className="flex flex-wrap justify-center gap-2">
        <span
          data-gal-fade=""
          className="rounded-full border border-emerald-400/40 bg-emerald-500/20 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-300"
        >
          FREE
        </span>
        <span
          data-gal-fade=""
          className="rounded-full border border-violet-400/50 bg-violet-500/25 px-3 py-1 font-mono text-[11px] font-semibold text-violet-200"
        >
          PRO
        </span>
        <span
          data-gal-fade=""
          className="rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-[11px] font-medium text-white/80"
        >
          MIT
        </span>
      </div>
      <div className="flex gap-2">
        <span className="h-2 w-14 rounded-full bg-white/12" />
        <span className="h-2 w-10 rounded-full bg-violet-400/30" />
      </div>
    </div>
  )
}

export function CopySlugPreview() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_50%_25%,rgba(124,58,237,0.24),#090812_74%)] px-6 pb-24 pt-12">
      <div className="relative flex w-full max-w-[240px] items-center justify-between gap-2 overflow-hidden rounded-xl border border-white/15 bg-zinc-900/95 px-3.5 py-2.5 shadow-lg">
        <span className="truncate font-mono text-xs text-violet-200/90">@luva/glass-bubble</span>
        <span
          data-gal-pulse=""
          className="flex size-7 shrink-0 items-center justify-center rounded-[7px] border border-violet-300/40 bg-violet-500/80 font-mono text-[10px] font-bold text-white shadow-sm"
        >
          {'</>'}
        </span>
      </div>
    </div>
  )
}

export function VersionDiffPreview() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_50%_25%,rgba(124,58,237,0.24),#090812_74%)] px-6 pb-24 pt-12">
      <div className="flex w-full max-w-[232px] flex-col gap-2 rounded-xl border border-white/12 bg-zinc-900/95 p-3.5 font-mono text-[10px]">
        <div
          data-gal-fade=""
          className="flex items-center gap-2 rounded-md bg-rose-500/15 px-2 py-1 text-rose-300"
        >
          <span>-</span>
          <span className="h-1.5 w-24 rounded-full bg-rose-300/50" />
        </div>
        <div
          data-gal-fade=""
          className="flex items-center gap-2 rounded-md bg-emerald-500/15 px-2 py-1 text-emerald-300"
        >
          <span>+</span>
          <span className="h-1.5 w-32 rounded-full bg-emerald-300/65" />
        </div>
        <div
          data-gal-fade=""
          className="flex items-center gap-2 rounded-md bg-violet-500/15 px-2 py-1 text-violet-200"
        >
          <span>~</span>
          <span className="h-1.5 w-20 rounded-full bg-violet-300/55" />
        </div>
      </div>
    </div>
  )
}
