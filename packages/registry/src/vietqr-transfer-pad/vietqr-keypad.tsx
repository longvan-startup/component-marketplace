'use client'

import type { VietQrTransferLabels } from './vietqr-labels'
import { formatCurrencyValue, type KeypadKey } from './vietqr-math'

const KEY_ROWS: readonly KeypadKey[] = [
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '000',
  '0',
  'del',
]
const QUICK_AMOUNTS = [100_000, 500_000, 1_000_000, 5_000_000] as const

interface KeypadProps {
  recipientName: string
  bankName: string
  accountNumber: string
  amount: number
  currency: string
  hint: string
  memo: string
  labels: VietQrTransferLabels
  onMemoChange: (value: string) => void
  onPreset: (value: number) => void
  onPressKey: (key: KeypadKey) => void
  onConfirm: () => void
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'BK'
  const first = parts[0]?.[0] ?? ''
  const last = parts.length > 1 ? (parts.at(-1)?.[0] ?? '') : ''
  return `${first}${last}`.toUpperCase()
}

/** Clean modern fintech recipient header, amount box, memo field, and numeric keypad. */
export function VietQrKeypad(props: KeypadProps) {
  const { amount, currency, labels: m } = props
  const memoPlaceholder = m.memoPlaceholder ?? 'Add a note (optional)'

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="vqr-recipient min-w-0">
        <span aria-hidden="true" className="vqr-avatar">
          {initialsOf(props.recipientName)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold text-[var(--vqr-ink)]">
            {props.recipientName}
          </p>
          <p className="truncate text-[11.5px] tabular-nums text-[var(--vqr-muted)]">
            {props.bankName} / {props.accountNumber}
          </p>
        </div>
        <span className="vqr-fee-badge">{m.zeroFee}</span>
      </div>

      <div className="vqr-amount-box min-w-0">
        <div className="vqr-amount text-right text-[var(--vqr-ink)]">
          {formatCurrencyValue(amount, currency)}
        </div>
        <div className="mt-1 flex items-center justify-between gap-2 text-[11.5px]">
          <button
            type="button"
            onClick={() => props.onPressKey('clear')}
            className="cursor-pointer font-medium text-[var(--vqr-muted)] hover:text-[var(--vqr-ink)]"
          >
            {m.clearKey}
          </button>
          <span className="truncate text-[var(--vqr-muted)]">{props.hint}</span>
        </div>
      </div>

      <input
        type="text"
        value={props.memo}
        maxLength={50}
        aria-label={memoPlaceholder}
        placeholder={memoPlaceholder}
        onChange={(e) => props.onMemoChange(e.target.value)}
        className="vqr-memo-input"
      />

      <div className="grid grid-cols-4 gap-1.5">
        {QUICK_AMOUNTS.map((preset) => {
          const active = amount === preset
          const tag = preset >= 1_000_000 ? `${preset / 1_000_000}M` : `${preset / 1_000}K`
          return (
            <button
              key={preset}
              type="button"
              data-active={active ? 'true' : 'false'}
              onClick={() => props.onPreset(preset)}
              className="vqr-chip focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vqr-accent)]"
            >
              {tag}
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {KEY_ROWS.map((k) => (
          <button
            key={k}
            type="button"
            aria-label={k === 'del' ? m.backspaceLabel : k}
            onClick={() => props.onPressKey(k)}
            className="vqr-key focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vqr-accent)]"
          >
            {k === 'del' ? (
              <svg
                viewBox="0 0 20 20"
                className="size-4.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                aria-hidden="true"
              >
                <path d="M7.5 4.5h8a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5h-8L3 10l4.5-5.5Z" />
                <path d="m10 8 4 4m0-4-4 4" strokeLinecap="round" />
              </svg>
            ) : (
              k
            )}
          </button>
        ))}
      </div>

      <button
        type="button"
        disabled={amount <= 0}
        onClick={props.onConfirm}
        className="vqr-confirm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vqr-accent)] disabled:cursor-not-allowed disabled:opacity-45"
      >
        {amount > 0
          ? `${m.confirmPrefix} ${formatCurrencyValue(amount, currency)}`
          : m.enterAmountCta}
      </button>
    </div>
  )
}
