'use client'

/**
 * VietQR Transfer Pad — Clean daylight-minimal fintech transfer keypad with
 * live currency wording, optional memo field, and real scannable EMVCo /
 * NAPAS 247 VietQR generation (zero external dependencies).
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { playTactileClick } from '../_shared/tactile-click'
import { VietQrKeypad } from './vietqr-keypad'
import {
  ACCENT_TONE_MAP,
  DEFAULT_RECIPIENT,
  DEFAULT_VIETQR_LABELS,
  type TransferRecipient,
  type TransferResult,
  type VietQrTransferLabels,
} from './vietqr-labels'
import {
  applyKeypadInput,
  buildVietQrPayload,
  formatMagnitudeHint,
  type KeypadKey,
  resolveBankBin,
} from './vietqr-math'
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
  const normalizedAccent = ACCENT_TONE_MAP[accentTone] ?? 'emerald'

  const [mode, setMode] = useState<'transfer' | 'qr'>('transfer')
  const [digits, setDigits] = useState(() => String(Math.max(0, Math.floor(initialAmount))))
  const [memo, setMemo] = useState('')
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
  const payload = useMemo(() => {
    const bankBin = resolveBankBin(recipient.bankName, recipient.bankBin)
    return buildVietQrPayload({
      bankBin,
      accountNumber: recipient.accountNumber,
      amount,
      memo,
      currency,
    })
  }, [amount, currency, memo, recipient.accountNumber, recipient.bankBin, recipient.bankName])

  const clickSfx = (kind: 'on' | 'off' | 'latch') => playTactileClick(audioRef, kind)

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
      memo: memo.trim() || undefined,
      referenceCode: `TX${String((amount % 8999) + 1000)}`,
    }
    setReceipt(result)
    clickSfx('latch')
    onTransfer?.(result)
  }

  const copyText = (text: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard)
      void navigator.clipboard.writeText(text).catch(() => {})
    clickSfx('on')
  }

  return (
    <section
      aria-label={m.stageLabel}
      data-theme={theme}
      data-accent={normalizedAccent}
      data-bare={bare ? 'true' : 'false'}
      className="vqr-card flex min-w-0 flex-col gap-3.5"
    >
      <div className="vqr-seg">
        {(['transfer', 'qr'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            aria-pressed={mode === tab}
            onClick={() => {
              setMode(tab)
              clickSfx('on')
            }}
            className="vqr-seg-btn focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--vqr-accent)]"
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
          payload={payload}
          isSampleRecipient={recipient === DEFAULT_RECIPIENT}
          copied={copied}
          labels={m}
          onCopyAccount={() => {
            copyText(recipient.accountNumber.replace(/\s+/g, ''))
            setCopied(true)
            setTimeout(() => setCopied(false), 1600)
          }}
          onCopyPayload={() => copyText(payload)}
        />
      ) : receipt ? (
        <VietQrReceiptView
          labels={m}
          recipientName={receipt.recipient.name}
          bankName={receipt.recipient.bankName}
          amount={receipt.amount}
          currency={receipt.currency}
          memo={receipt.memo}
          referenceCode={receipt.referenceCode}
          onReset={() => setReceipt(null)}
        />
      ) : (
        <VietQrKeypad
          recipientName={recipient.name}
          bankName={recipient.bankName}
          accountNumber={recipient.accountNumber}
          amount={amount}
          currency={currency}
          hint={hint}
          memo={memo}
          labels={m}
          onMemoChange={setMemo}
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
