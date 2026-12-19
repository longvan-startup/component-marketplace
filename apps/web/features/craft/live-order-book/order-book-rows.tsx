'use client'

/** Ask and Bid liquidity depth rows with proportional background bars and fill flashes. */
import { type BookLevel, formatBookPrice, type MarketPair } from './order-book-engine'

export interface SelectedQuote {
  side: 'bid' | 'ask'
  price: number
  size: number
}

export function bookPillClass(active: boolean, light: boolean): string {
  const base =
    'cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-[10.5px] font-medium transition-colors'
  if (active) {
    return `${base} ${light ? 'border-[#18181b] bg-[#18181b] text-white' : 'border-white bg-white text-[#0e1016]'}`
  }
  return `${base} ${
    light
      ? 'border-black/14 bg-black/[0.04] text-[#4b4842] hover:bg-black/[0.08]'
      : 'border-white/14 bg-white/[0.04] text-[#aeb4c4] hover:bg-white/[0.1] hover:text-white'
  }`
}

export function bookGroupClass(active: boolean, light: boolean): string {
  const base =
    'cursor-pointer rounded-md border px-1.5 py-0.5 font-mono text-[10px] transition-colors'
  if (active) {
    return `${base} ${
      light
        ? 'border-emerald-600/45 bg-emerald-50 text-emerald-800'
        : 'border-emerald-400/60 bg-emerald-500/15 text-emerald-200'
    }`
  }
  return `${base} ${
    light
      ? 'border-black/12 bg-black/[0.03] text-zinc-600 hover:text-zinc-900'
      : 'border-white/12 bg-white/[0.03] text-[#8d93a6] hover:text-white'
  }`
}

export function OrderBookSide({
  pair,
  side,
  rows,
  selectedPrice,
  light = false,
  onSelect,
}: {
  pair: MarketPair
  side: 'bid' | 'ask'
  rows: BookLevel[]
  selectedPrice: number | null
  light?: boolean
  onSelect: (quote: SelectedQuote) => void
}) {
  const isAsk = side === 'ask'
  return (
    <div className="flex flex-col gap-0.5">
      {rows.map((row) => {
        const isSelected = selectedPrice !== null && Math.abs(selectedPrice - row.price) < 0.0001
        return (
          <button
            key={row.id}
            type="button"
            data-book-row={side}
            onClick={() => onSelect({ side, price: row.price, size: row.size })}
            className={`relative grid h-7 w-full cursor-pointer grid-cols-3 items-center overflow-hidden rounded-[6px] px-2.5 text-right font-mono text-[11.5px] tabular-nums transition-colors duration-150 ${
              isSelected
                ? light
                  ? 'bg-black/[0.07] ring-1 ring-black/20'
                  : 'bg-white/[0.1] ring-1 ring-white/25'
                : row.flash
                  ? isAsk
                    ? 'bg-rose-500/20'
                    : 'bg-emerald-500/20'
                  : light
                    ? 'hover:bg-black/[0.04]'
                    : 'hover:bg-white/[0.05]'
            }`}
          >
            <span
              aria-hidden="true"
              style={{ width: `${row.depthPct}%` }}
              className={`pointer-events-none absolute inset-y-0 right-0 transition-[width] duration-300 ease-out ${
                isAsk ? 'bg-rose-500/14' : 'bg-emerald-500/14'
              }`}
            />
            <span
              className={`relative z-10 text-left font-medium ${
                isAsk
                  ? light
                    ? 'text-rose-700'
                    : 'text-rose-400'
                  : light
                    ? 'text-emerald-700'
                    : 'text-emerald-400'
              }`}
            >
              {formatBookPrice(pair, row.price)}
            </span>
            <span className={`relative z-10 ${light ? 'text-[#27272a]' : 'text-[#d4d7e2]'}`}>
              {row.size.toFixed(2)}
            </span>
            <span className={`relative z-10 ${light ? 'text-[#52525b]' : 'text-[#868c9e]'}`}>
              {row.total.toFixed(2)}
            </span>
          </button>
        )
      })}
    </div>
  )
}
