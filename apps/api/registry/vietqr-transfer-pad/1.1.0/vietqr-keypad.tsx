'use client'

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
  amount: number
  currency: string
  hint: string
  recipientPrefix: string
  zeroFee: string
  clearKey: string
  backspaceLabel: string
  confirmPrefix: string
  enterAmountCta: string
  onPreset: (value: number) => void
  onPressKey: (key: KeypadKey) => void
  onConfirm: () => void
}

/** Ledger amount readout and stoneware numeric keypad for VietQrTransferPad. */
export function VietQrKeypad(props: KeypadProps) {
  const { amount, currency } = props

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="vqr-ledger min-w-0">
        <div className="mb-2 flex min-w-0 items-center justify-between gap-2 border-b border-[var(--vqr-line)] pb-2 text-[11px]">
          <span className="min-w-0 flex-1 truncate text-[var(--vqr-muted)]">
            {props.recipientPrefix}{' '}
            <strong className="font-semibold text-[var(--vqr-ink)]">{props.recipientName}</strong>
            {' / '}
            {props.bankName}
          </span>
          <span className="shrink-0 font-semibold text-[var(--vqr-stamp)]">{props.zeroFee}</span>
        </div>

        <div className="vqr-amount text-right text-[var(--vqr-ink)]">
          {formatCurrencyValue(amount, currency)}
        </div>

        <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px]">
          <button
            type="button"
            onClick={() => props.onPressKey('clear')}
            className="cursor-pointer font-medium text-[var(--vqr-muted)] underline decoration-[var(--vqr-line)] underline-offset-2 hover:text-[var(--vqr-ink)]"
          >
            {props.clearKey}
          </button>
          <span className="truncate text-[var(--vqr-muted)]">{props.hint}</span>
        </div>
      </div>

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

      <div className="grid grid-cols-3 gap-2">
        {KEY_ROWS.map((k) => (
          <button
            key={k}
            type="button"
            aria-label={k === 'del' ? props.backspaceLabel : k}
            onClick={() => props.onPressKey(k)}
            className="vqr-key focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vqr-accent)]"
          >
            {k === 'del' ? (
              <svg
                viewBox="0 0 20 20"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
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
          ? `${props.confirmPrefix} ${formatCurrencyValue(amount, currency)}`
          : props.enterAmountCta}
      </button>
    </div>
  )
}
