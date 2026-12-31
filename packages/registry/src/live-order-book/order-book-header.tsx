'use client'

import './order-book-header.css'
import type { ReactElement } from 'react'
import { getPairTickLabel, type MarketPair } from './order-book-engine'

export interface OrderBookHeaderProps {
  pairs: readonly MarketPair[]
  pair: MarketPair
  groups: readonly number[]
  group: number
  paused: boolean
  pauseLabel: string
  resumeLabel: string
  tickStepLabel: string
  symbol?: string
  showControls?: boolean
  onSelectPair: (pair: MarketPair) => void
  onSelectGroup: (group: number) => void
  onTogglePause: () => void
}

export function OrderBookHeader({
  pairs,
  pair,
  groups,
  group,
  paused,
  pauseLabel,
  resumeLabel,
  tickStepLabel,
  symbol,
  showControls = true,
  onSelectPair,
  onSelectGroup,
  onTogglePause,
}: OrderBookHeaderProps): ReactElement | null {
  if (!symbol && !showControls) return null

  return (
    <div className="lob-header">
      {symbol ? (
        <span className="lob-symbol" data-book-symbol="">
          {symbol}
        </span>
      ) : (
        <fieldset className="lob-tabs" aria-label="Market pair">
          {pairs.map((p) => {
            const active = pair === p
            return (
              <button
                key={p}
                type="button"
                aria-pressed={active}
                data-book-pair={p}
                data-active={active ? 'true' : 'false'}
                onClick={() => onSelectPair(p)}
                className="lob-tab"
              >
                {p}/USD
              </button>
            )
          })}
        </fieldset>
      )}

      {showControls ? (
        <div className="lob-controls">
          <fieldset className="lob-tick-group" aria-label={tickStepLabel}>
            {groups.map((g) => {
              const tickText = getPairTickLabel(pair, g)
              const active = group === g
              return (
                <button
                  key={g}
                  type="button"
                  aria-pressed={active}
                  aria-label={`${tickStepLabel} ${tickText}`}
                  data-active={active ? 'true' : 'false'}
                  onClick={() => onSelectGroup(g)}
                  className="lob-tick-btn"
                >
                  {tickText}
                </button>
              )
            })}
          </fieldset>

          <button
            type="button"
            aria-pressed={paused}
            onClick={onTogglePause}
            className="lob-stream-btn"
          >
            <span aria-hidden="true" className="lob-status-dot" />
            <span>{paused ? resumeLabel : pauseLabel}</span>
          </button>
        </div>
      ) : null}
    </div>
  )
}
