'use client'

import { useMemo, useState } from 'react'
import type { VietQrTransferLabels } from './vietqr-labels'
import { encodeQrMatrix, formatCurrencyValue } from './vietqr-math'

interface VietQrPanelProps {
  bankName: string
  accountName: string
  accountNumber: string
  amount: number
  currency: string
  /** `null` when the recipient is not valid; `problem` then says why. */
  payload: string | null
  problem?: string
  isSampleRecipient: boolean
  copied: boolean
  labels: VietQrTransferLabels
  onCopyAccount: () => void
  onCopyPayload: () => void
}

/** Real ISO/IEC 18004 VietQR panel with 4-module quiet zone and SVG export. */
export function VietQrPanel(props: VietQrPanelProps) {
  const { payload, amount, currency, labels: m } = props
  const [payloadCopied, setPayloadCopied] = useState(false)
  const qr = useMemo(() => (payload ? encodeQrMatrix(payload) : null), [payload])
  const quiet = 4
  const total = (qr?.size ?? 0) + quiet * 2
  const pathData = useMemo(() => {
    const cmds: string[] = []
    if (!qr) return ''
    for (let y = 0; y < qr.size; y++) {
      const row = qr.modules[y]
      if (!row) continue
      for (let x = 0; x < qr.size; x++) {
        if (row[x]) cmds.push(`M${x + quiet} ${y + quiet}h1v1h-1z`)
      }
    }
    return cmds.join('')
  }, [qr])

  const handleDownload = () => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="crispEdges"><rect width="${total}" height="${total}" fill="#ffffff"/><path d="${pathData}" fill="#0f172a"/></svg>`
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `vietqr-${props.accountNumber.replace(/\D/g, '')}.svg`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex min-w-0 flex-col items-center gap-3 pt-1 text-center">
      <div className="flex flex-col items-center gap-0.5">
        <span className="text-[11px] font-semibold tracking-[0.04em] text-[var(--vqr-accent)] uppercase">
          {m.qrBadge}
        </span>
        <p className="vqr-amount text-[var(--vqr-ink)]">
          {amount > 0 ? formatCurrencyValue(amount, currency) : props.bankName}
        </p>
      </div>

      {qr ? (
        <div className="vqr-qr-sheet">
          <svg
            viewBox={`0 0 ${total} ${total}`}
            className="block size-48 sm:size-52"
            shapeRendering="crispEdges"
            role="img"
            aria-label={`${m.qrBadge} ${props.accountName} ${formatCurrencyValue(amount, currency)}`}
          >
            <rect width={total} height={total} fill="#ffffff" />
            <path d={pathData} fill="#0f172a" />
          </svg>
        </div>
      ) : (
        <div role="alert" className="w-full space-y-1 rounded-xl bg-[var(--vqr-well)] px-4 py-8">
          <p className="text-[13px] font-semibold text-[var(--vqr-ink)]">{m.qrUnavailable}</p>
          <p className="text-xs leading-5 text-[var(--vqr-muted)]">{props.problem}</p>
        </div>
      )}

      <div className="space-y-0.5">
        <p className="text-[13px] font-semibold text-[var(--vqr-ink)]">{props.accountName}</p>
        <p className="text-xs tabular-nums text-[var(--vqr-muted)]">
          {props.bankName} / {props.accountNumber}
        </p>
        {props.isSampleRecipient ? (
          <p className="text-[11px] font-medium text-[var(--vqr-muted)]">
            {m.demoNotice ?? 'Sample account for preview'}
          </p>
        ) : null}
      </div>

      {qr ? (
        <>
          <div className="grid w-full grid-cols-3 gap-1.5">
            <button
              type="button"
              data-active={props.copied ? 'true' : 'false'}
              onClick={props.onCopyAccount}
              className="vqr-action-btn focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vqr-accent)]"
            >
              {props.copied ? m.copiedAccount : m.copyAccount}
            </button>
            <button
              type="button"
              data-active={payloadCopied ? 'true' : 'false'}
              onClick={() => {
                props.onCopyPayload()
                setPayloadCopied(true)
                setTimeout(() => setPayloadCopied(false), 1600)
              }}
              className="vqr-action-btn focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vqr-accent)]"
            >
              {payloadCopied ? (m.copiedPayload ?? 'QR copied') : (m.copyPayload ?? 'Copy QR')}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="vqr-action-btn focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--vqr-accent)]"
            >
              {m.downloadQr ?? 'Save SVG'}
            </button>
          </div>

          <p className="max-w-[290px] text-[11px] leading-4 text-[var(--vqr-muted)]">
            {m.qrCaption}
          </p>
        </>
      ) : null}
    </div>
  )
}
