'use client'

/**
 * VietQR Transfer Pad — Cotton-paper teller slip and stoneware numeric keypad
 * with live currency wording, synchronized QR voucher, and stamped receipt state.
 */
import { useEffect, useRef, useState } from 'react'
import { playTactileClick } from '@/lib/luva/tactile-click'
import { VietQrKeypad } from './vietqr-keypad'
import {
  ACCENT_HEX,
  DEFAULT_RECIPIENT,
  DEFAULT_VIETQR_LABELS,
  type NormalizedAccent,
  type TransferRecipient,
  type TransferResult,
  type VietQrTransferLabels,
} from './vietqr-labels'
import { applyKeypadInput, formatMagnitudeHint, type KeypadKey } from './vietqr-math'
import { VietQrPanel } from './vietqr-qr-panel'
import { VietQrReceiptView } from './vietqr-receipt'
import './vietqr-transfer-pad.css'
import './vietqr-controls.css'

export type { TransferRecipient, TransferResult } from './vietqr-labels'

export function VietQrTransferPad({
  recipient = DEFAULT_RECIPIENT,
  initialAmount = 500_000,
  currency = 'VND',
  accentTone = 'emerald',
  autoplayTick,
  theme = 'light',
  bare = false,
  labels,
  onTransfer,
}: {
  recipient?: TransferRecipient
  initialAmount?: number
  currency?: string
  accentTone?: 'violet' | 'emerald' | 'cobalt' | 'vermilion'
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<VietQrTransferLabels>
  onTransfer?: (result: TransferResult) => void
}) {
  const m: VietQrTransferLabels = { ...DEFAULT_VIETQR_LABELS, ...labels }
  const normalizedAccent: NormalizedAccent =
    accentTone === 'cobalt' || accentTone === 'violet'
      ? 'cobalt'
      : accentTone === 'vermilion'
        ? 'vermilion'
        : 'emerald'
  const accentHex =
    theme === 'dark' ? ACCENT_HEX[normalizedAccent].dark : ACCENT_HEX[normalizedAccent].light

  const [mode, setMode] = useState<'transfer' | 'qr'>('transfer')
  const [digits, setDigits] = useState(() => String(Math.max(0, Math.floor(initialAmount))))
  const [receipt, setReceipt] = useState<TransferResult | null>(null)
  const [copied, setCopied] = useState(false)
  const audioRef = useRef<AudioContext | null>(null)

  useEffect(() => {
    setDigits(String(Math.max(0, Math.floor(initialAmount))))
    setReceipt(null)
  }, [initialAmount])

  useEffect(() => {
    if (!autoplayTick) return
    setMode(autoplayTick % 2 === 1 ? 'qr' : 'transfer')
  }, [autoplayTick])

  const amount = Number(digits || '0')
  const hint = formatMagnitudeHint(amount, {
    zero: m.zeroAmount,
    thousand: m.thousandUnit,
    million: m.millionUnit,
    billion: m.billionUnit,
    unit: m.baseUnit,
  })

  const clickSfx = (kind: 'on' | 'off' | 'latch') => {
    playTactileClick(audioRef, kind)
  }

  const pressKey = (key: KeypadKey) => {
    setReceipt(null)
    setDigits((prev) => applyKeypadInput(prev, key))
    clickSfx(key === 'del' || key === 'clear' ? 'off' : 'on')
  }

  const handleConfirm = () => {
    if (amount <= 0) return
    const result: TransferResult = {
      recipient,
      amount,
      currency,
      referenceCode: `TX${String((amount % 8999) + 1000)}`,
    }
    setReceipt(result)
    clickSfx('latch')
    onTransfer?.(result)
  }

  const handleCopyAccount = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard
        .writeText(recipient.accountNumber.replace(/\s+/g, ''))
        .catch(() => {})
    }
    setCopied(true)
    clickSfx('on')
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <section
      aria-label={m.stageLabel}
      data-theme={theme}
      data-accent={normalizedAccent}
      data-bare={bare ? 'true' : 'false'}
      className="vqr-slip flex min-w-0 flex-col gap-3.5"
    >
      <div className="vqr-tabs">
        {(['transfer', 'qr'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            aria-pressed={mode === tab}
            onClick={() => {
              setMode(tab)
              clickSfx('on')
            }}
            className="vqr-tab focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--vqr-accent)]"
          >
            {tab === 'transfer' ? m.modeTransfer : m.modeQr}
          </button>
        ))}
      </div>

      {mode === 'qr' ? (
        <VietQrPanel
          bankName={recipient.bankName}
          accountName={recipient.name}
          accountNumber={recipient.accountNumber}
          amount={amount}
          currency={currency}
          accentHex={accentHex}
          qrBadge={m.qrBadge}
          qrCaption={m.qrCaption}
          copyLabel={m.copyAccount}
          copiedLabel={m.copiedAccount}
          copied={copied}
          onCopyAccount={handleCopyAccount}
        />
      ) : receipt ? (
        <VietQrReceiptView
          successTitle={m.successTitle}
          recipientPrefix={m.recipientPrefix}
          newTransfer={m.newTransfer}
          recipientName={receipt.recipient.name}
          bankName={receipt.recipient.bankName}
          amount={receipt.amount}
          currency={receipt.currency}
          referenceCode={receipt.referenceCode}
          onReset={() => setReceipt(null)}
        />
      ) : (
        <VietQrKeypad
          recipientName={recipient.name}
          bankName={recipient.bankName}
          amount={amount}
          currency={currency}
          hint={hint}
          recipientPrefix={m.recipientPrefix}
          zeroFee={m.zeroFee}
          clearKey={m.clearKey}
          backspaceLabel={m.backspaceLabel}
          confirmPrefix={m.confirmPrefix}
          enterAmountCta={m.enterAmountCta}
          onPreset={(preset) => {
            setDigits(String(preset))
            clickSfx('on')
          }}
          onPressKey={pressKey}
          onConfirm={handleConfirm}
        />
      )}
    </section>
  )
}
