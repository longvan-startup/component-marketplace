'use client'

import './order-book-spread.css'
import type { ReactElement } from 'react'
import { formatBookPrice, type MarketPair } from './order-book-engine'

export interface OrderBookSpreadProps {
  pair: MarketPair
  midPrice: number
  spread: number
  spreadBps: number
  bidRatio: number
  dir: 'up' | 'down'
  spreadLabel: string
  priceDecimals?: number
}

export function OrderBookSpread({
  pair,
  midPrice,
  spread,
  spreadBps,
  bidRatio,
  dir,
  spreadLabel,
  priceDecimals,
}: OrderBookSpreadProps): ReactElement {
  const askRatio = Math.max(0, 100 - bidRatio)

  return (
    <div className="lob-spread">
      <div className="lob-spread-inner">
        <span data-book-mid="" data-dir={dir} className="lob-mid">
          <svg
            aria-hidden="true"
            width="8"
            height="8"
            viewBox="0 0 8 8"
            fill="currentColor"
            className="lob-mid-arrow"
          >
            {dir === 'up' ? (
              <path d="M4 1.2 7.2 6.4H0.8L4 1.2Z" />
            ) : (
              <path d="M4 6.8 0.8 1.6H7.2L4 6.8Z" />
            )}
          </svg>
          <span>{formatBookPrice(pair, midPrice, priceDecimals)}</span>
        </span>

        <span className="lob-spread-center">
          <span>{spreadLabel}</span>
          <span className="lob-spread-val lob-spread-abs">
            {formatBookPrice(pair, spread, priceDecimals)}
          </span>
          <span className="lob-spread-val">({spreadBps.toFixed(1)} bps)</span>
        </span>

        <span className="lob-ratio">
          <span className="lob-sr-only">Bid </span>
          <span className="lob-ratio-bid">{bidRatio}%</span>
          <span className="lob-ratio-sep" aria-hidden="true">
            /
          </span>
          <span className="lob-sr-only"> Ask </span>
          <span className="lob-ratio-ask">{askRatio}%</span>
        </span>
      </div>

      <div className="lob-balance-track" aria-hidden="true">
        <span className="lob-balance-bid" style={{ width: `${bidRatio}%` }} />
      </div>
    </div>
  )
}
