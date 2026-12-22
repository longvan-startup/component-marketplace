'use client'

/** Ask and Bid liquidity depth rows with proportional background bars and fill flashes. */
import type { ReactElement } from 'react'
import { type BookLevel, formatBookPrice, type MarketPair } from './order-book-engine'

export interface SelectedQuote {
  side: 'bid' | 'ask'
  price: number
  size: number
}

export function OrderBookSide({
  pair,
  side,
  theme = 'dark',
  rows,
  selectedPrice,
  onSelect,
}: {
  pair: MarketPair
  side: 'bid' | 'ask'
  theme?: 'dark' | 'light'
  rows: BookLevel[]
  selectedPrice: number | null
  onSelect: (quote: SelectedQuote) => void
}): ReactElement {
  const isAsk = side === 'ask'
  const isLight = theme === 'light'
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
                ? isLight
                  ? 'bg-black/[0.07] ring-1 ring-black/20'
                  : 'bg-white/[0.1] ring-1 ring-white/25'
                : row.flash
                  ? isAsk
                    ? 'bg-rose-500/20'
                    : 'bg-emerald-500/20'
                  : isLight
                    ? 'hover:bg-black/[0.04]'
                    : 'hover:bg-white/[0.05]'
            }`}
          >
            <span
              aria-hidden="true"
              style={{ width: `${row.depthPct}%` }}
              className={`pointer-events-none absolute inset-y-0 right-0 transition-[width] duration-300 ease-out ${
                isAsk
                  ? isLight
                    ? 'bg-rose-500/12'
                    : 'bg-rose-500/14'
                  : isLight
                    ? 'bg-emerald-500/12'
                    : 'bg-emerald-500/14'
              }`}
            />
            <span
              className={`relative z-10 text-left font-medium ${
                isAsk
                  ? isLight
                    ? 'text-rose-600'
                    : 'text-rose-400'
                  : isLight
                    ? 'text-emerald-600'
                    : 'text-emerald-400'
              }`}
            >
              {formatBookPrice(pair, row.price)}
            </span>
            <span className={`relative z-10 ${isLight ? 'text-[#27272a]' : 'text-[#d4d7e2]'}`}>
              {row.size.toFixed(2)}
            </span>
            <span className={`relative z-10 ${isLight ? 'text-[#71717a]' : 'text-[#868c9e]'}`}>
              {row.total.toFixed(2)}
            </span>
          </button>
        )
      })}
    </div>
  )
}
