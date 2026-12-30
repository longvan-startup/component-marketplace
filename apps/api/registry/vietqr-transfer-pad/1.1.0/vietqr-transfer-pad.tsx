'use client'

/**
 * VietQR Transfer Pad — Tactile digital banking keypad with live currency
 * formatting, magnitude hints, instant VietQR code generation, and receipt state.
 */
import { useEffect, useRef, useState } from 'react'
import { playTactileClick } from '@/lib/luva/tactile-click'
import { VietQrKeypad } from './vietqr-keypad'
import { DEFAULT_VIETQR_LABELS, type VietQrTransferLabels } from './vietqr-labels'
import {
  applyKeypadInput,
  formatCurrencyValue,
  formatMagnitudeHint,
  type KeypadKey,
} from './vietqr-math'
import { VietQrPanel } from './vietqr-qr-panel'

export interface TransferRecipient {
  name: string
  bankName: string
  accountNumber: string
}

export interface TransferResult {
  recipient: TransferRecipient
  amount: number
  currency: string
  referenceCode: string
}

const DEFAULT_RECIPIENT: TransferRecipient = {
  name: 'NGUYEN MINH LONG',
  bankName: 'MB Bank',
  accountNumber: '0988 123 456',
}

const DEFAULT_ACCENT = { hex: '#7c3aed', btn: 'bg-[#7c3aed] hover:bg-[#6d28d9]' }
const ACCENTS: Record<string, { hex: string; btn: string }> = {
  violet: DEFAULT_ACCENT,
  emerald: { hex: '#059669', btn: 'bg-[#059669] hover:bg-[#047857]' },
  cobalt: { hex: '#2563eb', btn: 'bg-[#2563eb] hover:bg-[#1d4ed8]' },
}

export function VietQrTransferPad({
  recipient = DEFAULT_RECIPIENT,
  initialAmount = 500_000,
  currency = 'VND',
  accentTone = 'violet',
  autoplayTick,
  theme = 'dark',
  bare = false,
  labels,
  onTransfer,
}: {
  recipient?: TransferRecipient
  initialAmount?: number
  currency?: string
  accentTone?: 'violet' | 'emerald' | 'cobalt'
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<VietQrTransferLabels>
  onTransfer?: (result: TransferResult) => void
}) {
  const m: VietQrTransferLabels = { ...DEFAULT_VIETQR_LABELS, ...labels }
  const isLight = theme === 'light'
  const accent = ACCENTS[accentTone] ?? DEFAULT_ACCENT

  const [mode, setMode] = useState<'transfer' | 'qr'>('transfer')
  const [digits, setDigits] = useState(() => String(Math.max(0, Math.floor(initialAmount))))
  const [soundOn, setSoundOn] = useState(true)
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
    if (soundOn) playTactileClick(audioRef, kind)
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
      referenceCode: `LV${String((amount % 8999) + 1000)}`,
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
      className={
        bare
          ? `flex w-full select-none flex-col gap-3.5 rounded-2xl border p-4 transition-colors duration-200 sm:p-5 ${
              isLight
                ? 'border-zinc-200 bg-white text-[#18181b]'
                : 'border-zinc-800 bg-[#111218] text-[#f4f4f6]'
            }`
          : `mx-auto flex w-full max-w-[410px] select-none flex-col gap-3.5 rounded-[22px] border p-4 transition-colors duration-200 sm:p-5 ${
              isLight
                ? 'border-black/10 bg-white text-[#18181b] shadow-[0_20px_48px_rgba(24,24,27,0.1)]'
                : 'border-white/10 bg-[#111218] text-[#f4f4f6] shadow-[0_20px_48px_rgba(0,0,0,0.48)]'
            }`
      }
    >
      {!bare ? (
        <div className="flex items-center justify-between gap-2">
          <p
            className={`font-mono text-[10.5px] tracking-[0.12em] ${isLight ? 'text-[#71717a]' : 'text-[#8b90a0]'}`}
          >
            {m.heading}
          </p>
          <button
            type="button"
            aria-pressed={soundOn}
            onClick={() => setSoundOn((s) => !s)}
            className={`cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[10.5px] font-medium ${
              isLight
                ? 'border-black/12 bg-black/[0.04] text-[#52525b]'
                : 'border-white/12 bg-white/[0.05] text-[#a1a1aa]'
            }`}
          >
            {soundOn ? m.soundOn : m.soundOff}
          </button>
        </div>
      ) : null}

      <div
        className={`grid grid-cols-2 gap-1 rounded-xl border p-1 ${
          isLight ? 'border-black/10 bg-[#f4f4f6]' : 'border-white/10 bg-[#181922]'
        }`}
      >
        {(['transfer', 'qr'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            aria-pressed={mode === tab}
            onClick={() => {
              setMode(tab)
              clickSfx('on')
            }}
            className={`cursor-pointer rounded-lg py-2 text-xs font-bold transition-colors ${
              mode === tab
                ? `${accent.btn} text-white`
                : isLight
                  ? 'text-[#52525b] hover:text-[#18181b]'
                  : 'text-[#a1a1aa] hover:text-white'
            }`}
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
          accentHex={accent.hex}
          isLight={isLight}
          qrBadge={m.qrBadge}
          qrCaption={m.qrCaption}
          copyLabel={m.copyAccount}
          copiedLabel={m.copiedAccount}
          copied={copied}
          onCopyAccount={handleCopyAccount}
        />
      ) : receipt ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-5 text-center">
          <span className="grid size-11 place-items-center rounded-full bg-emerald-500 text-white">
            <svg
              viewBox="0 0 20 20"
              className="size-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              aria-hidden="true"
            >
              <path d="m4.5 10.5 3.5 3.5 7.5-8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <p className="text-sm font-bold">{m.successTitle}</p>
          <p className="font-mono text-2xl font-extrabold tabular-nums">
            {formatCurrencyValue(receipt.amount, receipt.currency)}
          </p>
          <p className={`text-xs ${isLight ? 'text-[#52525b]' : 'text-[#a1a1aa]'}`}>
            {m.recipientPrefix}: {receipt.recipient.name} · #{receipt.referenceCode}
          </p>
          <button
            type="button"
            onClick={() => setReceipt(null)}
            className="mt-1 cursor-pointer rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
          >
            {m.newTransfer}
          </button>
        </div>
      ) : (
        <VietQrKeypad
          recipientName={recipient.name}
          bankName={recipient.bankName}
          amount={amount}
          currency={currency}
          hint={hint}
          accentBtn={accent.btn}
          isLight={isLight}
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
