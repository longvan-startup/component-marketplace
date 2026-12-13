'use client'

import type { CatalogItem } from '../../../features/catalog/catalog-source'

/**
 * True-material miniature posters for Market Candle Chart, Metallic Identity
 * Card, and the honest fallback specimen for components without a custom stage.
 * Upper-weighted framing leaves room for full-bleed gallery card docks.
 */
const MINI_CANDLES = [
  { id: 'c0', bull: true, top: 44, body: 18, wTop: 36, wBot: 68 },
  { id: 'c1', bull: false, top: 40, body: 14, wTop: 34, wBot: 60 },
  { id: 'c2', bull: true, top: 34, body: 20, wTop: 26, wBot: 58 },
  { id: 'c3', bull: true, top: 24, body: 16, wTop: 18, wBot: 46 },
  { id: 'c4', bull: false, top: 28, body: 14, wTop: 22, wBot: 48 },
  { id: 'c5', bull: true, top: 20, body: 22, wTop: 12, wBot: 46 },
  { id: 'c6', bull: false, top: 24, body: 12, wTop: 18, wBot: 42 },
  { id: 'c7', bull: true, top: 14, body: 18, wTop: 8, wBot: 38 },
  { id: 'c8', bull: true, top: 10, body: 16, wTop: 4, wBot: 30 },
] as const

export function MarketCandlePreview() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#0e1013] px-5 pb-20 pt-10">
      <div className="w-full max-w-[238px] overflow-hidden rounded-xl border border-white/10 bg-[#0b0d10] p-3 shadow-[0_12px_28px_rgba(0,0,0,0.45)]">
        <div className="mb-2 flex items-baseline justify-between font-mono">
          <span className="text-[10px] font-semibold tracking-wider text-[#f4f4f6]">
            LUVA <span className="text-[#717680]">$198.40</span>
          </span>
          <span className="text-[9.5px] font-medium text-[#22c55e]">+4.82%</span>
        </div>
        <div className="relative h-[74px] w-full">
          <span className="pointer-events-none absolute inset-x-0 top-1/3 h-px bg-white/[0.06]" />
          <span className="pointer-events-none absolute inset-x-0 top-2/3 h-px bg-white/[0.06]" />
          <div className="relative flex h-full items-stretch justify-between px-1">
            {MINI_CANDLES.map((c) => {
              const color = c.bull ? '#22c55e' : '#ef4444'
              return (
                <span key={c.id} className="relative block h-full w-3">
                  <span
                    className="absolute left-1/2 w-[1.25px] -translate-x-1/2"
                    style={{
                      top: `${c.wTop}px`,
                      height: `${c.wBot - c.wTop}px`,
                      background: color,
                    }}
                  />
                  <span
                    data-poster-bar=""
                    className="absolute left-1/2 w-2 -translate-x-1/2 rounded-[1.5px]"
                    style={{ top: `${c.top}px`, height: `${c.body}px`, background: color }}
                  />
                </span>
              )
            })}
          </div>
          <svg
            aria-hidden="true"
            viewBox="0 0 200 74"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <polyline
              fill="none"
              stroke="rgba(245,158,11,0.85)"
              strokeWidth="1.5"
              points="8,54 32,48 56,44 80,34 104,35 128,28 152,29 176,20 194,16"
            />
          </svg>
        </div>
      </div>
    </div>
  )
}

export function MetallicCardPreview() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#141519] px-6 pb-20 pt-10">
      <div
        className="relative flex aspect-[1.586/1] w-full max-w-[216px] -rotate-3 flex-col justify-between overflow-hidden rounded-[14px] border border-white/18 p-3.5 text-[#f1f2f5] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_18px_32px_rgba(0,0,0,0.5)]"
        style={{
          background:
            'repeating-linear-gradient(90deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 3px), linear-gradient(135deg, #24262c 0%, #131418 48%, #20232b 100%)',
        }}
      >
        <span
          data-gal-shimmer=""
          className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-linear-to-r from-transparent via-white/18 to-transparent"
        />
        <div className="relative z-10 flex items-center justify-between">
          <span className="font-mono text-[8px] font-semibold tracking-[0.2em]">LUVA PRIVATE</span>
          <span className="font-mono text-[7.5px] tracking-widest text-[#9398a6]">TI-0428</span>
        </div>
        <div
          className="relative z-10 h-6 w-8 overflow-hidden rounded-[4px] border border-black/25"
          style={{
            background: 'linear-gradient(135deg, #e7d09c 0%, #b5924c 52%, #f1dea9 100%)',
          }}
        >
          <span className="absolute inset-y-0 left-1/3 w-px bg-black/25" />
          <span className="absolute inset-y-0 right-1/3 w-px bg-black/25" />
          <span className="absolute inset-x-0 top-1/2 h-px bg-black/25" />
        </div>
        <div className="relative z-10 flex items-end justify-between font-mono">
          <span className="text-[9.5px] tracking-[0.14em] tabular-nums">4532 •••• 9814</span>
          <span className="text-[8px] text-[#9398a6]">08/29</span>
        </div>
      </div>
    </div>
  )
}

const CATEGORY_ACCENT = {
  animation: { dot: 'bg-emerald-400', border: 'border-emerald-400/35', tint: 'bg-emerald-400/12' },
  'react-component': {
    dot: 'bg-violet-400',
    border: 'border-violet-400/35',
    tint: 'bg-violet-400/12',
  },
  tool: { dot: 'bg-amber-400', border: 'border-amber-400/35', tint: 'bg-amber-400/12' },
} as const

export function GenericStagePreview({
  item,
}: {
  item: Pick<CatalogItem, 'slug' | 'category' | 'latestVersion'>
}) {
  const tone = CATEGORY_ACCENT[item.category]
  return (
    <div
      className="flex h-full w-full items-center justify-center bg-[#111216] px-6 pb-20 pt-10"
      style={{
        backgroundImage: 'radial-gradient(rgba(255,255,255,0.11) 1px, transparent 1px)',
        backgroundSize: '18px 18px',
      }}
    >
      <div className="w-full max-w-[232px] overflow-hidden rounded-xl border border-white/12 bg-[#16171d] p-3.5 shadow-[0_14px_30px_rgba(0,0,0,0.45)]">
        <div className="flex items-center justify-between gap-2 font-mono text-[9.5px] text-[#8d909c]">
          <span className="inline-flex items-center gap-1.5">
            <span className={`size-2 rounded-[2px] ${tone.dot}`} />
            <span className="size-2 rounded-[2px] bg-white/25" />
            <span className="size-2 rounded-[2px] bg-white/12" />
          </span>
          <span className="tabular-nums">v{item.latestVersion}</span>
        </div>
        <div className="my-3.5 flex items-center justify-center">
          <div className="relative size-12">
            <span
              className={`absolute bottom-0 left-0 size-5 rounded-[4px] border ${tone.border} ${tone.tint}`}
            />
            <span
              className={`absolute left-3.5 top-3.5 size-5 rounded-[4px] border ${tone.border} ${tone.tint}`}
            />
            <span
              className={`absolute right-0 top-0 size-5 rounded-[4px] border ${tone.border} ${tone.tint}`}
            />
          </div>
        </div>
        <div className="truncate rounded-md border border-white/8 bg-[#111217] px-2.5 py-1.5 text-center font-mono text-[10px] text-[#d4d4dc]">
          {item.slug}
        </div>
      </div>
    </div>
  )
}
