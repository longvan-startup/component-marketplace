'use client'

import { useMemo } from 'react'
import type { SpendingSlice, VaultTransaction } from './vault-logic'

interface SpendingBarProps {
  slices: readonly SpendingSlice[]
  transactions: readonly VaultTransaction[]
  totalCount: number
  activeCategory: string | null
  allLabel: string
  recentLabel: string
  emptyLabel: string
  onToggleCategory: (id: string | null) => void
}

/** Flat category allocation bar, filter key, and hairline-ruled ledger rows. */
export function VaultSpendingBar({
  slices,
  transactions,
  totalCount,
  activeCategory,
  allLabel,
  recentLabel,
  emptyLabel,
  onToggleCategory,
}: SpendingBarProps) {
  const sliceColors = useMemo(() => new Map(slices.map((s) => [s.id, s.color])), [slices])
  const countLabel =
    activeCategory === null ? `${transactions.length}` : `${transactions.length} / ${totalCount}`

  return (
    <div className="bvc-body">
      <div className="bvc-allocation">
        <div className="bvc-bar">
          {slices.map((slice) => {
            const active = activeCategory === slice.id
            const dimmed = activeCategory !== null && !active
            return (
              <button
                key={slice.id}
                type="button"
                aria-label={`${slice.label} ${slice.percent}%`}
                aria-pressed={active}
                data-dimmed={dimmed ? 'true' : undefined}
                onClick={() => onToggleCategory(active ? null : slice.id)}
                style={{ width: `${slice.percent}%`, backgroundColor: slice.color }}
                className="bvc-bar-seg"
              />
            )
          })}
        </div>

        <div className="bvc-chips">
          <button
            type="button"
            aria-pressed={activeCategory === null}
            onClick={() => onToggleCategory(null)}
            className="bvc-chip"
          >
            {allLabel}
          </button>
          {slices.map((slice) => {
            const active = activeCategory === slice.id
            return (
              <button
                key={slice.id}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleCategory(active ? null : slice.id)}
                className="bvc-chip"
              >
                <span
                  className="bvc-swatch"
                  style={{ backgroundColor: slice.color }}
                  aria-hidden="true"
                />
                <span>{slice.label}</span>
                <span className="bvc-chip-pct">{slice.percent}%</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="bvc-ledger">
        <div className="bvc-ledger-head">
          <p className="bvc-ledger-title">{recentLabel}</p>
          <span className="bvc-ledger-count">{countLabel}</span>
        </div>

        {transactions.length === 0 ? (
          <p className="bvc-empty">{emptyLabel}</p>
        ) : (
          <div className="bvc-rows">
            {transactions.map((tx) => {
              const color = sliceColors.get(tx.categoryId)
              return (
                <div key={tx.id} className="bvc-row">
                  <div className="bvc-row-main">
                    <p className="bvc-merchant">{tx.merchant}</p>
                    <p className="bvc-meta">
                      {color ? (
                        <span
                          className="bvc-dot"
                          style={{ backgroundColor: color }}
                          aria-hidden="true"
                        />
                      ) : null}
                      <span>{tx.timestamp}</span>
                    </p>
                  </div>
                  <span className="bvc-amount" data-positive={tx.positive ? 'true' : undefined}>
                    {tx.amountFormatted}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
