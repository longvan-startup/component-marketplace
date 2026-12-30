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
  isLight: boolean
  qrBadge: string
  qrCaption: string
  copyLabel: string
  copiedLabel: string
  copied: boolean
  onCopyAccount: () => void
}

/** Scannable-style VietQR preview card synchronized live with the entered transfer amount. */
export function VietQrPanel({
  bankName,
  accountName,
  accountNumber,
  amount,
  currency,
  accentHex,
  isLight,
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
    <div
      className={`flex flex-col items-center gap-3 rounded-2xl border p-4 text-center ${
        isLight
          ? 'border-black/10 bg-[#f6f5f1] text-[#18181b]'
          : 'border-white/10 bg-[#181922] text-[#f4f4f6]'
      }`}
    >
      <span className="rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-[10px] font-bold tracking-[0.08em] text-emerald-500">
        {qrBadge}
      </span>

      <p className="font-mono text-xl font-bold tracking-tight tabular-nums">
        {formatCurrencyValue(amount, currency)}
      </p>

      <div className="rounded-2xl bg-white p-3 shadow-[0_12px_28px_rgba(0,0,0,0.22)]">
        <svg viewBox="0 0 156 156" className="size-40" aria-hidden="true">
          {cells.map((cell) => (
            <rect
              key={`${cell.x}-${cell.y}`}
              x={cell.x * 12}
              y={cell.y * 12}
              width={10}
              height={10}
              rx={cell.finder ? 2.5 : 2}
              fill={cell.finder ? accentHex : '#18181b'}
            />
          ))}
        </svg>
      </div>

      <div className="space-y-0.5">
        <p className="text-xs font-bold tracking-wide">{accountName}</p>
        <p className={`font-mono text-xs ${isLight ? 'text-[#52525b]' : 'text-[#a1a1aa]'}`}>
          {accountNumber} · {bankName}
        </p>
      </div>

      <button
        type="button"
        onClick={onCopyAccount}
        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
          copied
            ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-500'
            : isLight
              ? 'border-black/12 bg-white text-[#18181b] hover:bg-black/[0.04]'
              : 'border-white/14 bg-white/[0.06] text-white hover:bg-white/[0.12]'
        }`}
      >
        {copied ? copiedLabel : copyLabel}
      </button>

      <p className={`max-w-[260px] text-[11px] ${isLight ? 'text-[#71717a]' : 'text-[#8b90a0]'}`}>
        {qrCaption}
      </p>
    </div>
  )
}
