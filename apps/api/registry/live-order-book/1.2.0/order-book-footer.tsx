'use client'

import './order-book-footer.css'
import type { ReactElement } from 'react'
import { formatBookPrice, formatBookSize, type MarketPair } from './order-book-engine'
import type { SelectedQuote } from './order-book-rows'

export interface OrderBookFooterProps {
  pair: MarketPair
  selected: SelectedQuote | null
  bidDepthTotal: number
  askDepthTotal: number
  bidPickedLabel: string
  askPickedLabel: string
  bidDepthLabel: string
  askDepthLabel: string
  clearLabel: string
  priceDecimals?: number
  onClear: () => void
}

export function OrderBookFooter({
  pair,
  selected,
  bidDepthTotal,
  askDepthTotal,
  bidPickedLabel,
  askPickedLabel,
  bidDepthLabel,
  askDepthLabel,
  clearLabel,
  priceDecimals,
  onClear,
}: OrderBookFooterProps): ReactElement {
  return (
    <div className="lob-footer">
      {selected ? (
        <>
          <span className="lob-footer-metric">
            <span aria-hidden="true" data-side={selected.side} className="lob-swatch" />
            <span>{selected.side === 'bid' ? bidPickedLabel : askPickedLabel}</span>
            <span data-side={selected.side} className="lob-footer-val">
              {formatBookPrice(pair, selected.price, priceDecimals)}
            </span>
            <span className="lob-footer-val">({formatBookSize(selected.size)})</span>
          </span>
          <button type="button" onClick={onClear} className="lob-clear-btn">
            {clearLabel}
          </button>
        </>
      ) : (
        <>
          <span className="lob-footer-metric">
            <span aria-hidden="true" data-side="bid" className="lob-swatch" />
            <span>{bidDepthLabel}</span>
            <span data-side="bid" className="lob-footer-val">
              {formatBookSize(bidDepthTotal)}
            </span>
          </span>
          <span className="lob-footer-metric">
            <span>{askDepthLabel}</span>
            <span data-side="ask" className="lob-footer-val">
              {formatBookSize(askDepthTotal)}
            </span>
            <span aria-hidden="true" data-side="ask" className="lob-swatch" />
          </span>
        </>
      )}
    </div>
  )
}
