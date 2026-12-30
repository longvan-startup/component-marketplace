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
  accentBtn: string
  isLight: boolean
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

/** Tactile numeric keypad and amount readout for VietQrTransferPad. */
export function VietQrKeypad(props: KeypadProps) {
  const { isLight, amount, currency, accentBtn } = props

  return (
    <>
      <div
        className={`rounded-2xl border p-3.5 ${
          isLight ? 'border-black/10 bg-[#f7f7f5]' : 'border-white/10 bg-[#181922]'
        }`}
      >
        <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px]">
          <span className={`min-w-0 truncate ${isLight ? 'text-[#52525b]' : 'text-[#a1a1aa]'}`}>
            {props.recipientPrefix}:{' '}
            <strong className={isLight ? 'text-[#18181b]' : 'text-white'}>
              {props.recipientName}
            </strong>{' '}
            ({props.bankName})
          </span>
          <span className="shrink-0 font-semibold text-emerald-500">{props.zeroFee}</span>
        </div>
        <div className="text-right font-mono text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl">
          {formatCurrencyValue(amount, currency)}
        </div>
        <div className="mt-1 flex items-center justify-between gap-2 text-[11px]">
          <button
            type="button"
            onClick={() => props.onPressKey('clear')}
            className={`cursor-pointer font-medium underline-offset-2 hover:underline ${
              isLight ? 'text-[#71717a]' : 'text-[#8b90a0]'
            }`}
          >
            {props.clearKey}
          </button>
          <span className={isLight ? 'text-[#52525b]' : 'text-[#a1a1aa]'}>{props.hint}</span>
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
              onClick={() => props.onPreset(preset)}
              className={`cursor-pointer rounded-lg border py-1.5 font-mono text-[11px] font-bold transition-colors ${
                active
                  ? `${accentBtn} border-transparent text-white`
                  : isLight
                    ? 'border-black/10 bg-[#f4f4f6] text-[#27272a] hover:border-black/25'
                    : 'border-white/10 bg-[#1a1b24] text-[#d4d4d8] hover:border-white/25'
              }`}
            >
              {tag}
            </button>
          )
        })}
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {KEY_ROWS.map((k) => (
          <button
            key={k}
            type="button"
            aria-label={k === 'del' ? props.backspaceLabel : k}
            onClick={() => props.onPressKey(k)}
            className={`flex h-11 cursor-pointer items-center justify-center rounded-xl border font-mono text-base font-bold transition-transform active:scale-95 ${
              isLight
                ? 'border-black/10 bg-[#f7f7f9] text-[#18181b] hover:bg-[#ededf2]'
                : 'border-white/10 bg-[#1a1b24] text-white hover:bg-[#232532]'
            }`}
          >
            {k === 'del' ? (
              <svg
                viewBox="0 0 20 20"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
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
        className={`h-11 w-full cursor-pointer rounded-xl text-sm font-bold text-white transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 ${accentBtn}`}
      >
        {amount > 0
          ? `${props.confirmPrefix} ${formatCurrencyValue(amount, currency)}`
          : props.enterAmountCta}
      </button>
    </>
  )
}
