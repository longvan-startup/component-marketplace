'use client'

import type { SpendingSlice, VaultTransaction } from './vault-logic'

interface SpendingBarProps {
  slices: readonly SpendingSlice[]
  transactions: readonly VaultTransaction[]
  activeCategory: string | null
  isLight: boolean
  allLabel: string
  recentLabel: string
  emptyLabel: string
  onToggleCategory: (id: string | null) => void
}

/** Interactive segmented spending bar, category legend chips, and filtered ledger rows. */
export function VaultSpendingBar({
  slices,
  transactions,
  activeCategory,
  isLight,
  allLabel,
  recentLabel,
  emptyLabel,
  onToggleCategory,
}: SpendingBarProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex h-3 w-full gap-1 overflow-hidden rounded-full">
        {slices.map((slice) => {
          const dimmed = activeCategory !== null && activeCategory !== slice.id
          return (
            <button
              key={slice.id}
              type="button"
              aria-label={`${slice.label} ${slice.percent}%`}
              aria-pressed={activeCategory === slice.id}
              onClick={() => onToggleCategory(activeCategory === slice.id ? null : slice.id)}
              style={{ width: `${slice.percent}%`, backgroundColor: slice.color }}
              className={`h-full cursor-pointer rounded-xs transition-opacity duration-200 ${
                dimmed ? 'opacity-25' : 'opacity-100 hover:brightness-110'
              }`}
            />
          )
        })}
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          aria-pressed={activeCategory === null}
          onClick={() => onToggleCategory(null)}
          className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
            activeCategory === null
              ? 'border-[#7c3aed] bg-[#7c3aed]/15 text-[#a78bfa]'
              : isLight
                ? 'border-black/10 bg-[#f4f4f6] text-[#52525b]'
                : 'border-white/10 bg-[#181922] text-[#a1a1aa]'
          }`}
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
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                active
                  ? 'border-[#7c3aed] bg-[#7c3aed]/15 text-[#a78bfa]'
                  : isLight
                    ? 'border-black/10 bg-[#f4f4f6] text-[#27272a]'
                    : 'border-white/10 bg-[#181922] text-[#d4d4d8]'
              }`}
            >
              <span className="size-2 rounded-full" style={{ backgroundColor: slice.color }} />
              <span>
                {slice.label} {slice.percent}%
              </span>
            </button>
          )
        })}
      </div>

      <div className="space-y-1.5">
        <p
          className={`font-mono text-[10px] font-semibold uppercase tracking-[0.12em] ${
            isLight ? 'text-[#71717a]' : 'text-[#7f8494]'
          }`}
        >
          {recentLabel}
        </p>
        {transactions.length === 0 ? (
          <p
            className={`py-4 text-center text-xs ${isLight ? 'text-[#71717a]' : 'text-[#8b90a0]'}`}
          >
            {emptyLabel}
          </p>
        ) : (
          transactions.map((tx) => (
            <div
              key={tx.id}
              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-xs ${
                isLight ? 'border-black/8 bg-[#f7f7f5]' : 'border-white/8 bg-[#181922]'
              }`}
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{tx.merchant}</p>
                <p className={`text-[11px] ${isLight ? 'text-[#71717a]' : 'text-[#8b90a0]'}`}>
                  {tx.timestamp}
                </p>
              </div>
              <span
                className={`shrink-0 font-mono font-bold tabular-nums ${
                  tx.positive ? 'text-emerald-500' : ''
                }`}
              >
                {tx.amountFormatted}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
