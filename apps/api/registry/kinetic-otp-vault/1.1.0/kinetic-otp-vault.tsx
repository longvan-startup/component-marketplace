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
import { prefersReducedMotion } from '@/lib/luva/frame-loop'
import {
  playOtpErrorMotion,
  playOtpKeyTick,
  playOtpRejectThud,
  playOtpSuccessMotion,
  playOtpUnlockChime,
  sanitizeOtpPaste,
} from './otp-vault-audio'
import {
  OTP_ERR_GLYPHS,
  OTP_SLOTS,
  OtpVaultActions,
  OtpVaultHeader,
  otpShellClass,
  otpSlotClass,
  otpStatusClass,
} from './otp-vault-parts'

export interface KineticOtpVaultLabels {
  stageLabel: string
  kicker: string
  title: string
  digitPrefix: string
  statusIdle: string
  statusOk: string
  statusErr: string
  demoOk: string
  demoErr: string
  resetBtn: string
  soundOn: string
  soundOff: string
}

const DEFAULT_LABELS: KineticOtpVaultLabels = {
  stageLabel: 'Kinetic 6-digit OTP passcode input with unlock and error choreography',
  kicker: 'TWO-FACTOR AUTH · VAULT',
  title: 'Enter 6-digit OTP code',
  digitPrefix: 'OTP digit',
  statusIdle: 'Try 123456 to unlock or enter any other code',
  statusOk: 'Verified · Security latch unlocked cleanly',
  statusErr: 'Code mismatch · Laser sweep cleared digits',
  demoOk: 'Try valid code',
  demoErr: 'Try wrong code',
  resetBtn: 'Reset',
  soundOn: 'Key sound: On',
  soundOff: 'Key sound: Off',
}

export function KineticOtpVault({
  expectedCode = '123456',
  vaultSpeed = 100,
  autoplayTick,
  theme = 'dark',
  bare = false,
  labels,
}: {
  expectedCode?: string
  vaultSpeed?: number
  autoplayTick?: number
  theme?: 'dark' | 'light'
  bare?: boolean
  labels?: Partial<KineticOtpVaultLabels>
}) {
  const m: KineticOtpVaultLabels = { ...DEFAULT_LABELS, ...labels }
  const light = theme === 'light'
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

  const scaleMs = useCallback(
    (base: number) => Math.round(base / Math.max(0.55, vaultSpeed / 100)),
    [vaultSpeed],
  )

  const focusSlot = useCallback((slot: number) => {
    setActiveSlot(slot)
    inputRefs.current[slot]?.focus()
  }, [])

  const evaluate = useCallback(
    (nextDigits: string[]) => {
      clearTimers()
      const joined = nextDigits.join('')
      if (joined.length < 6) {
        setPhase('idle')
        return
      }
      if (joined === expectedCode) {
        setPhase('ok')
        if (soundOn) playOtpUnlockChime(audioRef)
        if (!prefersReducedMotion()) {
          playOtpSuccessMotion(inputRefs.current, beamRef.current, scaleMs)
        }
        return
      }
      setPhase('err')
      if (soundOn) playOtpRejectThud(audioRef)
      if (!prefersReducedMotion()) playOtpErrorMotion(railRef.current, beamRef.current, scaleMs)
      timersRef.current.push(
        setTimeout(() => setDigits(OTP_SLOTS.map((i) => OTP_ERR_GLYPHS[i] ?? '×')), scaleMs(210)),
        setTimeout(() => {
          setDigits(['', '', '', '', '', ''])
          focusSlot(0)
        }, scaleMs(520)),
      )
    },
    [clearTimers, expectedCode, focusSlot, scaleMs, soundOn],
  )

  const runPreset = useCallback(
    (code: string) => {
      clearTimers()
      const next = sanitizeOtpPaste(code)
      setDigits(next)
      setActiveSlot(5)
      evaluate(next)
    },
    [clearTimers, evaluate],
  )

  useEffect(() => {
    if (!autoplayTick) return
    runPreset(autoplayTick % 2 === 1 ? expectedCode : '948201')
  }, [autoplayTick, expectedCode, runPreset])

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
    if ((e.key === 'Backspace' && !digits[idx] && idx > 0) || (e.key === 'ArrowLeft' && idx > 0))
      focusSlot(idx - 1)
    else if (e.key === 'ArrowRight' && idx < 5) focusSlot(idx + 1)
  }

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const next = sanitizeOtpPaste(e.clipboardData.getData('text'))
    setDigits(next)
    setActiveSlot(Math.min(5, next.filter(Boolean).length))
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
      className={
        bare
          ? 'flex w-full flex-col items-center gap-4'
          : `flex w-full flex-col items-center gap-4 rounded-[22px] border px-3.5 py-6 transition-colors duration-200 sm:px-6 sm:py-7 ${otpShellClass(light)}`
      }
    >
      {!bare ? (
        <OtpVaultHeader phase={phase} kicker={m.kicker} title={m.title} light={light} />
      ) : null}
      <div
        ref={railRef}
        className={`relative w-full max-w-[336px] overflow-hidden rounded-2xl border p-2.5 sm:p-3 ${light ? 'border-zinc-200 bg-zinc-50' : 'border-white/10 bg-[#171821]'}`}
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
          {OTP_SLOTS.map((slot) => (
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
              aria-label={`${m.digitPrefix} ${slot + 1}`}
              onFocus={() => setActiveSlot(slot)}
              onChange={(e) => setSlotDigit(slot, e.target.value)}
              onKeyDown={(e) => onKeyDown(slot, e)}
              onPaste={onPaste}
              className={otpSlotClass(phase, activeSlot === slot, light)}
            />
          ))}
        </div>
      </div>
      {!bare || phase !== 'idle' ? (
        <p
          role="status"
          className={`text-center font-mono text-[11px] ${otpStatusClass(phase, light)}`}
        >
          {phase === 'ok' ? m.statusOk : phase === 'err' ? m.statusErr : m.statusIdle}
        </p>
      ) : null}
      {!bare ? (
        <OtpVaultActions
          soundOn={soundOn}
          light={light}
          labels={m}
          onTryOk={() => runPreset(expectedCode)}
          onTryErr={() => runPreset('948201')}
          onReset={reset}
          onToggleSound={() => setSoundOn((s) => !s)}
        />
      ) : null}
    </section>
  )
}
