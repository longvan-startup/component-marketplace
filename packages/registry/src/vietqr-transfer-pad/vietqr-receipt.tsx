'use client'

import { formatCurrencyValue } from './vietqr-math'

interface ReceiptViewProps {
  successTitle: string
  recipientPrefix: string
  newTransfer: string
  recipientName: string
  bankName: string
  amount: number
  currency: string
  referenceCode: string
  onReset: () => void
}

/** Stamped confirmation slip shown after submitting a transfer. */
export function VietQrReceiptView({
  successTitle,
  recipientPrefix,
  newTransfer,
  recipientName,
  bankName,
  amount,
  currency,
  referenceCode,
  onReset,
}: ReceiptViewProps) {
  return (
    <div className="vqr-ledger flex min-w-0 flex-col items-center gap-3.5 py-6 text-center">
      <span className="vqr-stamp">{successTitle}</span>
      <p className="vqr-amount text-[var(--vqr-ink)]">{formatCurrencyValue(amount, currency)}</p>
      <dl className="w-full space-y-1.5 border-y border-dashed border-[var(--vqr-line)] py-3 text-left text-xs">
        <div className="flex justify-between gap-2">
          <dt className="text-[var(--vqr-muted)]">{recipientPrefix}</dt>
          <dd className="min-w-0 truncate font-semibold text-[var(--vqr-ink)]">{recipientName}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-[var(--vqr-muted)]">{bankName}</dt>
          <dd className="tabular-nums text-[var(--vqr-ink)]">#{referenceCode}</dd>
        </div>
      </dl>
      <button
        type="button"
        onClick={onReset}
        className="vqr-confirm px-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vqr-accent)]"
      >
        {newTransfer}
      </button>
    </div>
  )
}
