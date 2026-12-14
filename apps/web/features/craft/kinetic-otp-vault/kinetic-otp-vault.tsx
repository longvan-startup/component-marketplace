'use client'

/** 6-digit OTP vault rail with domino unlock choreography and crimson error laser sweep. */
import {
  type ClipboardEvent,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import { useMessages } from '../../../i18n/client'
import { prefersReducedMotion } from '../../../lib/gsap'
import {
  playOtpErrorMotion,
  playOtpKeyTick,
  playOtpRejectThud,
  playOtpSuccessMotion,
  playOtpUnlockChime,
  sanitizeOtpPaste,
} from './otp-vault-audio'
import { OtpVaultActions, OtpVaultHeader, otpSlotClass } from './otp-vault-parts'

const SLOTS = [0, 1, 2, 3, 4, 5] as const
const ERR_GLYPHS = ['#', '×', '!', '?', '*', '/'] as const

export function KineticOtpVault({
  expectedCode = '123456',
  vaultSpeed = 100,
}: {
  expectedCode?: string
  vaultSpeed?: number
}) {
  const m = useMessages().craft.otpVault
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', ''])
  const [activeSlot, setActiveSlot] = useState(0)
  const [phase, setPhase] = useState<'idle' | 'ok' | 'err'>('idle')
  const [soundOn, setSoundOn] = useState(true)
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])
  const railRef = useRef<HTMLDivElement>(null)
  const beamRef = useRef<HTMLDivElement>(null)
  const audioRef = useRef<AudioContext | null>(null)
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([])

  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) clearTimeout(id)
    timersRef.current = []
  }, [])
  useEffect(() => clearTimers, [clearTimers])

  const scaleMs = (base: number) => Math.round(base / Math.max(0.55, vaultSpeed / 100))

  const focusSlot = (slot: number) => {
    setActiveSlot(slot)
    inputRefs.current[slot]?.focus()
  }

  const animateSuccess = () => {
    setPhase('ok')
    if (soundOn) playOtpUnlockChime(audioRef)
    if (!prefersReducedMotion()) playOtpSuccessMotion(inputRefs.current, beamRef.current, scaleMs)
  }

  const animateError = () => {
    setPhase('err')
    if (soundOn) playOtpRejectThud(audioRef)
    if (!prefersReducedMotion()) playOtpErrorMotion(railRef.current, beamRef.current, scaleMs)
    timersRef.current.push(
      setTimeout(() => setDigits(SLOTS.map((i) => ERR_GLYPHS[i] ?? '×')), scaleMs(210)),
      setTimeout(() => {
        setDigits(['', '', '', '', '', ''])
        focusSlot(0)
      }, scaleMs(520)),
    )
  }

  const evaluate = (nextDigits: string[]) => {
    clearTimers()
    const joined = nextDigits.join('')
    if (joined.length < 6) {
      setPhase('idle')
      return
    }
    if (joined === expectedCode) animateSuccess()
    else animateError()
  }

  const setSlotDigit = (idx: number, raw: string) => {
    const ch = raw.replace(/\D/g, '').slice(-1)
    const next = [...digits]
    next[idx] = ch
    setDigits(next)
    if (ch && soundOn) playOtpKeyTick(audioRef, idx)
    if (ch && !prefersReducedMotion()) {
      inputRefs.current[idx]?.animate(
        [{ transform: 'scale(0.86)' }, { transform: 'scale(1.08)' }, { transform: 'scale(1)' }],
        { duration: 160, easing: 'ease-out' },
      )
    }
    if (ch && idx < 5) focusSlot(idx + 1)
    evaluate(next)
  }

  const onKeyDown = (idx: number, e: KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === 'Backspace' && !digits[idx] && idx > 0) || (e.key === 'ArrowLeft' && idx > 0)) {
      focusSlot(idx - 1)
    } else if (e.key === 'ArrowRight' && idx < 5) {
      focusSlot(idx + 1)
    }
  }

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const next = sanitizeOtpPaste(e.clipboardData.getData('text'))
    setDigits(next)
    setActiveSlot(Math.min(5, next.filter(Boolean).length))
    evaluate(next)
  }

  const runPreset = (code: string) => {
    clearTimers()
    const next = sanitizeOtpPaste(code)
    setDigits(next)
    setActiveSlot(5)
    evaluate(next)
  }

  const reset = () => {
    clearTimers()
    setDigits(['', '', '', '', '', ''])
    setPhase('idle')
    focusSlot(0)
  }

  return (
    <section
      aria-label={m.stageLabel}
      className="flex w-full flex-col items-center gap-4 rounded-[22px] border border-white/10 bg-[#111218] px-3.5 py-6 text-[#f4f4f6] shadow-[0_20px_48px_rgba(0,0,0,0.48)] sm:px-6 sm:py-7"
    >
      <OtpVaultHeader phase={phase} kicker={m.kicker} title={m.title} />

      <div
        ref={railRef}
        className="relative w-full max-w-[336px] overflow-hidden rounded-2xl border border-white/10 bg-[#171821] p-2.5 sm:p-3"
      >
        <div
          ref={beamRef}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 -translate-x-[120%] opacity-0 ${
            phase === 'err'
              ? 'bg-linear-to-r from-transparent via-rose-500/45 to-transparent'
              : 'bg-linear-to-r from-transparent via-emerald-400/45 to-transparent'
          }`}
        />
        <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
          {SLOTS.map((slot) => (
            <input
              key={slot}
              ref={(el) => {
                inputRefs.current[slot] = el
              }}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={1}
              value={digits[slot] ?? ''}
              aria-label={m.digitLabel(slot + 1)}
              onFocus={() => setActiveSlot(slot)}
              onChange={(e) => setSlotDigit(slot, e.target.value)}
              onKeyDown={(e) => onKeyDown(slot, e)}
              onPaste={onPaste}
              className={otpSlotClass(phase, activeSlot === slot)}
            />
          ))}
        </div>
      </div>

      <p
        role="status"
        className={`text-center font-mono text-[11px] ${
          phase === 'ok' ? 'text-emerald-300' : phase === 'err' ? 'text-rose-300' : 'text-[#848a9c]'
        }`}
      >
        {phase === 'ok' ? m.statusOk : phase === 'err' ? m.statusErr : m.statusIdle}
      </p>

      <OtpVaultActions
        soundOn={soundOn}
        labels={m}
        onTryOk={() => runPreset(expectedCode)}
        onTryErr={() => runPreset('948201')}
        onReset={reset}
        onToggleSound={() => setSoundOn((s) => !s)}
      />
    </section>
  )
}
