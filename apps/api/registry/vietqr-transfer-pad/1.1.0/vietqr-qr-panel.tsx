'use client'

import { useMemo } from 'react'
import { buildQrMatrix, formatCurrencyValue } from './vietqr-math'

interface VietQrPanelProps {
  bankName: string
  accountName: string
  accountNumber: string
  amount: number
  currency: string
  accentHex: string
  qrBadge: string
  qrCaption: string
  copyLabel: string
  copiedLabel: string
  copied: boolean
  onCopyAccount: () => void
}

/** Printed QR voucher panel framed with viewfinder crop marks. */
export function VietQrPanel({
  bankName,
  accountName,
  accountNumber,
  amount,
  currency,
  accentHex,
  qrBadge,
  qrCaption,
  copyLabel,
  copiedLabel,
  copied,
  onCopyAccount,
}: VietQrPanelProps) {
  const cells = useMemo(
    () => buildQrMatrix(`${bankName}|${accountNumber}|${amount}`),
    [accountNumber, amount, bankName],
  )

  return (
    <div className="vqr-ledger flex min-w-0 flex-col items-center gap-3 text-center">
      <span className="text-[11px] font-bold tracking-[0.06em] text-[var(--vqr-accent)] uppercase">
        {qrBadge}
      </span>

      <p className="vqr-amount text-[var(--vqr-ink)]">{formatCurrencyValue(amount, currency)}</p>

      <div className="vqr-qr-frame">
        <span className="vqr-qr-corner left-[-1px] top-[-1px] border-l-2 border-t-2" />
        <span className="vqr-qr-corner right-[-1px] top-[-1px] border-r-2 border-t-2" />
        <span className="vqr-qr-corner bottom-[-1px] left-[-1px] border-b-2 border-l-2" />
        <span className="vqr-qr-corner bottom-[-1px] right-[-1px] border-b-2 border-r-2" />
        <svg viewBox="0 0 156 156" className="size-40" aria-hidden="true">
          {cells.map((cell) => (
            <rect
              key={`${cell.x}-${cell.y}`}
              x={cell.x * 12}
              y={cell.y * 12}
              width={10}
              height={10}
              rx={cell.finder ? 1.5 : 0.75}
              fill={cell.finder ? accentHex : '#1c1b18'}
            />
          ))}
        </svg>
      </div>

      <div className="space-y-0.5">
        <p className="text-xs font-bold tracking-wide text-[var(--vqr-ink)]">{accountName}</p>
        <p className="text-xs tabular-nums text-[var(--vqr-muted)]">
          {accountNumber} / {bankName}
        </p>
      </div>

      <button
        type="button"
        onClick={onCopyAccount}
        className="vqr-chip px-4 py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vqr-accent)]"
        data-active={copied ? 'true' : 'false'}
      >
        {copied ? copiedLabel : copyLabel}
      </button>

      <p className="max-w-[260px] text-[11px] leading-4 text-[var(--vqr-muted)]">{qrCaption}</p>
    </div>
  )
}
