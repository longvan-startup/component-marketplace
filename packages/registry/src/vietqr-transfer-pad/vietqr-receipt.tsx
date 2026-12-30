'use client'

import type { VietQrTransferLabels } from './vietqr-labels'
import { formatCurrencyValue } from './vietqr-math'

interface ReceiptViewProps {
  labels: VietQrTransferLabels
  recipientName: string
  bankName: string
  amount: number
  currency: string
  memo?: string
  referenceCode: string
  onReset: () => void
}

/** Clean confirmation summary shown after submitting a transfer. */
export function VietQrReceiptView(props: ReceiptViewProps) {
  const { labels: m } = props
  return (
    <div className="flex min-w-0 flex-col items-center gap-3.5 py-4 text-center">
      <span className="grid size-11 place-items-center rounded-full bg-[var(--vqr-accent-soft)] text-[var(--vqr-accent)]">
        <svg
          viewBox="0 0 20 20"
          className="size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          aria-hidden="true"
        >
          <path d="m4.5 10.5 3.5 3.5 7.5-8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <p className="text-xs font-semibold text-[var(--vqr-accent)]">{m.successTitle}</p>
      <p className="vqr-amount text-[var(--vqr-ink)]">
        {formatCurrencyValue(props.amount, props.currency)}
      </p>
      <dl className="w-full space-y-2 rounded-xl bg-[var(--vqr-well)] p-3.5 text-left text-xs">
        <div className="flex justify-between gap-2">
          <dt className="text-[var(--vqr-muted)]">{m.recipientPrefix}</dt>
          <dd className="min-w-0 truncate font-semibold text-[var(--vqr-ink)]">
            {props.recipientName}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-[var(--vqr-muted)]">{props.bankName}</dt>
          <dd className="tabular-nums text-[var(--vqr-ink)]">#{props.referenceCode}</dd>
        </div>
        {props.memo ? (
          <div className="flex justify-between gap-2">
            <dt className="text-[var(--vqr-muted)]">{m.memoLabel ?? 'Note'}</dt>
            <dd className="min-w-0 truncate text-[var(--vqr-ink)]">{props.memo}</dd>
          </div>
        ) : null}
      </dl>
      <button
        type="button"
        onClick={props.onReset}
        className="vqr-confirm px-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vqr-accent)]"
      >
        {m.newTransfer}
      </button>
    </div>
  )
}
