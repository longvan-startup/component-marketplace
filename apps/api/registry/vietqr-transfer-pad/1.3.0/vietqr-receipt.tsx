'use client'

import type { TransferReceipt, TransferStatus } from './use-transfer-request'
import type { VietQrTransferLabels } from './vietqr-labels'
import { formatCurrencyValue } from './vietqr-math'

interface ReceiptViewProps {
  labels: VietQrTransferLabels
  receipt: TransferReceipt
  onReset: () => void
}

const ICONS: Record<TransferStatus, string> = {
  pending: 'M10 5v5l3.5 2M10 17.5a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15Z',
  confirmed: 'm4.5 10.5 3.5 3.5 7.5-8',
  failed: 'm5.5 5.5 9 9m0-9-9 9',
}

/** Summary of a submitted transfer: waiting, confirmed by the app, or failed. */
export function VietQrReceiptView(props: ReceiptViewProps) {
  const { labels: m, receipt } = props
  const confirmed = receipt.status === 'confirmed'
  const title = {
    pending: m.pendingTitle,
    confirmed: m.successTitle,
    failed: m.failedTitle,
  }[receipt.status]
  const tone = confirmed ? 'text-[var(--vqr-accent)]' : 'text-[var(--vqr-ink)]'
  return (
    <div className="flex min-w-0 flex-col items-center gap-3.5 py-4 text-center">
      <span
        className={`grid size-11 place-items-center rounded-full ${tone} ${
          confirmed ? 'bg-[var(--vqr-accent-soft)]' : 'bg-[var(--vqr-well)]'
        }`}
      >
        <svg
          viewBox="0 0 20 20"
          className="size-6"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          aria-hidden="true"
        >
          <path d={ICONS[receipt.status]} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <p role="status" className={`text-xs font-semibold ${tone}`}>
        {title}
      </p>
      <p className="vqr-amount text-[var(--vqr-ink)]">
        {formatCurrencyValue(receipt.amount, receipt.currency)}
      </p>
      <dl className="w-full space-y-2 rounded-xl bg-[var(--vqr-well)] p-3.5 text-left text-xs">
        <div className="flex justify-between gap-2">
          <dt className="text-[var(--vqr-muted)]">{m.recipientPrefix}</dt>
          <dd className="min-w-0 truncate font-semibold text-[var(--vqr-ink)]">
            {receipt.recipient.name}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-[var(--vqr-muted)]">{m.bankLabel}</dt>
          <dd className="min-w-0 truncate text-[var(--vqr-ink)]">{receipt.recipient.bankName}</dd>
        </div>
        {receipt.referenceCode ? (
          <div className="flex justify-between gap-2">
            <dt className="text-[var(--vqr-muted)]">{m.referenceLabel}</dt>
            <dd className="min-w-0 truncate tabular-nums text-[var(--vqr-ink)]">
              {receipt.referenceCode}
            </dd>
          </div>
        ) : null}
        {receipt.memo ? (
          <div className="flex justify-between gap-2">
            <dt className="text-[var(--vqr-muted)]">{m.memoLabel ?? 'Note'}</dt>
            <dd className="min-w-0 truncate text-[var(--vqr-ink)]">{receipt.memo}</dd>
          </div>
        ) : null}
      </dl>
      <button
        type="button"
        onClick={props.onReset}
        className="vqr-confirm px-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vqr-accent)]"
      >
        {receipt.status === 'failed' ? m.retryTransfer : m.newTransfer}
      </button>
    </div>
  )
}
