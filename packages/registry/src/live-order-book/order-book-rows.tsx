'use client'

import './order-book-rows.css'
import type { ReactElement } from 'react'
import {
  type BookLevel,
  formatBookPrice,
  formatBookSize,
  type MarketPair,
} from './order-book-engine'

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
  sideLabel,
  priceDecimals,
  onSelect,
}: {
  pair: MarketPair
  side: 'bid' | 'ask'
  theme?: 'dark' | 'light'
  rows: BookLevel[]
  selectedPrice: number | null
  sideLabel?: string
  priceDecimals?: number
  onSelect: (quote: SelectedQuote) => void
}): ReactElement {
  const isAsk = side === 'ask'
  const bestIndex = isAsk ? rows.length - 1 : 0
  const fallbackSide = isAsk ? 'Ask' : 'Bid'

  return (
    <div className="lob-side" data-side={side} data-theme={theme}>
      {rows.map((row, idx) => {
        const isSelected = selectedPrice !== null && Math.abs(selectedPrice - row.price) < 1e-9
        const isBest = idx === bestIndex
        return (
          <button
            key={row.id}
            type="button"
            aria-pressed={isSelected}
            data-book-row={side}
            data-side={side}
            data-best={isBest ? 'true' : 'false'}
            data-selected={isSelected ? 'true' : 'false'}
            data-flash={row.flash ? 'true' : 'false'}
            onClick={() => onSelect({ side, price: row.price, size: row.size })}
            className="lob-row"
          >
            <span
              aria-hidden="true"
              data-side={side}
              className="lob-depth-bar"
              style={{ width: `${row.depthPct}%` }}
            />
            <span className="lob-sr-only">{sideLabel ?? fallbackSide} </span>
            <span data-side={side} className="lob-cell-price">
              {formatBookPrice(pair, row.price, priceDecimals)}
            </span>
            <span className="lob-cell-size">{formatBookSize(row.size)}</span>
            <span className="lob-cell-total">{formatBookSize(row.total)}</span>
          </button>
        )
      })}
    </div>
  )
}
