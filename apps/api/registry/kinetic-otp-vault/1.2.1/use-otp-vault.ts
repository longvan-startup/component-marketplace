'use client'

/** State, keyboard navigation, paste sanitization, previewState, and verification timers for KineticOtpVault. */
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
  playOtpSlotPulse,
  playOtpSuccessMotion,
  playOtpUnlockChime,
  sanitizeOtpPaste,
} from './otp-vault-audio'
import { OTP_ERR_GLYPHS, OTP_SLOTS, type OtpPhase } from './otp-vault-parts'
import { dispatchOtpVerification } from './otp-vault-verify'

export { runOtpVerification } from './otp-vault-verify'

export type OtpPreviewState = 'interactive' | 'valid' | 'mismatch'

export interface UseOtpVaultOptions {
  expectedCode: string
  vaultSpeed: number
  previewState?: OtpPreviewState
  autoplayTick?: number
  disabled?: boolean
  sound?: boolean
  onComplete?: (code: string) => void
  onVerify?: (code: string) => boolean | Promise<boolean>
}

export function useOtpVault(opts: UseOtpVaultOptions) {
  const {
    expectedCode,
    vaultSpeed,
    previewState = 'interactive',
    autoplayTick,
    disabled = false,
    sound = true,
    onComplete,
    onVerify,
  } = opts
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', ''])
  const [activeSlot, setActiveSlot] = useState(0)
  const [phase, setPhase] = useState<OtpPhase>('idle')
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])
  const railRef = useRef<HTMLDivElement>(null)
  const beamRef = useRef<HTMLDivElement>(null)
  const audioRef = useRef<AudioContext | null>(null)
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([])
  const mountedRef = useRef(true)
  const verifySeqRef = useRef(0)
  const verifyingRef = useRef(false)
  const prevPreviewRef = useRef<OtpPreviewState>(previewState)
  const flagsRef = useRef({ disabled, sound })

  useEffect(() => {
    flagsRef.current = { disabled, sound }
  }, [disabled, sound])
  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) clearTimeout(id)
    timersRef.current = []
  }, [])
  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      clearTimers()
    }
  }, [clearTimers])

  const setPhaseState = useCallback((next: OtpPhase) => {
    verifyingRef.current = next === 'verifying'
    setPhase(next)
  }, [])
  const scaleMs = useCallback(
    (base: number) => Math.round(base / Math.max(0.55, vaultSpeed / 100)),
    [vaultSpeed],
  )
  const focusSlot = useCallback((slot: number) => {
    setActiveSlot(slot)
    inputRefs.current[slot]?.focus()
  }, [])

  const applyOk = useCallback(() => {
    setPhaseState('ok')
    if (flagsRef.current.sound) playOtpUnlockChime(audioRef)
    if (!prefersReducedMotion()) playOtpSuccessMotion(inputRefs.current, beamRef.current, scaleMs)
  }, [scaleMs, setPhaseState])

  const applyErr = useCallback(() => {
    setPhaseState('err')
    if (flagsRef.current.sound) playOtpRejectThud(audioRef)
    if (!prefersReducedMotion()) playOtpErrorMotion(railRef.current, beamRef.current, scaleMs)
    timersRef.current.push(
      setTimeout(() => setDigits(OTP_SLOTS.map((i) => OTP_ERR_GLYPHS[i] ?? '×')), scaleMs(210)),
      setTimeout(() => {
        setDigits(['', '', '', '', '', ''])
        if (!flagsRef.current.disabled) focusSlot(0)
      }, scaleMs(520)),
    )
  }, [focusSlot, scaleMs, setPhaseState])

  const evaluate = useCallback(
    (nextDigits: string[], notifyComplete = true) => {
      clearTimers()
      verifySeqRef.current += 1
      const joined = nextDigits.join('')
      if (joined.length < 6) {
        setPhaseState('idle')
        return
      }
      if (notifyComplete) onComplete?.(joined)
      const reqId = verifySeqRef.current
      dispatchOtpVerification({
        code: joined,
        expectedCode,
        onVerify,
        isCurrent: () => mountedRef.current && reqId === verifySeqRef.current,
        onVerifying: () => setPhaseState('verifying'),
        onOk: applyOk,
        onErr: applyErr,
      })
    },
    [applyErr, applyOk, clearTimers, expectedCode, onComplete, onVerify, setPhaseState],
  )

  const runPreset = useCallback(
    (code: string, notifyComplete = true) => {
      if (flagsRef.current.disabled || verifyingRef.current) return
      clearTimers()
      const next = sanitizeOtpPaste(code)
      setDigits(next)
      setActiveSlot(5)
      evaluate(next, notifyComplete)
    },
    [clearTimers, evaluate],
  )

  const reset = useCallback(() => {
    if (flagsRef.current.disabled || verifyingRef.current) return
    clearTimers()
    verifySeqRef.current += 1
    setDigits(['', '', '', '', '', ''])
    setPhaseState('idle')
    focusSlot(0)
  }, [clearTimers, focusSlot, setPhaseState])

  useEffect(() => {
    if (prevPreviewRef.current === previewState) return
    prevPreviewRef.current = previewState
    if (previewState === 'valid') runPreset(expectedCode, false)
    else if (previewState === 'mismatch') runPreset('948201', false)
    else reset()
  }, [expectedCode, previewState, reset, runPreset])

  useEffect(() => {
    if (!autoplayTick || onVerify || flagsRef.current.disabled || previewState !== 'interactive')
      return
    runPreset(autoplayTick % 2 === 1 ? expectedCode : '948201', false)
  }, [autoplayTick, expectedCode, onVerify, previewState, runPreset])

  const isLocked = () => flagsRef.current.disabled || verifyingRef.current
  const setSlotDigit = (idx: number, raw: string) => {
    if (isLocked()) return
    const ch = raw.replace(/\D/g, '').slice(-1)
    const next = [...digits]
    next[idx] = ch
    setDigits(next)
    if (ch && flagsRef.current.sound) playOtpKeyTick(audioRef, idx)
    if (ch && !prefersReducedMotion()) playOtpSlotPulse(inputRefs.current[idx] ?? null)
    if (ch && idx < 5) focusSlot(idx + 1)
    evaluate(next, true)
  }
  const onKeyDown = (idx: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (isLocked()) return
    if ((e.key === 'Backspace' && !digits[idx] && idx > 0) || (e.key === 'ArrowLeft' && idx > 0))
      focusSlot(idx - 1)
    else if (e.key === 'ArrowRight' && idx < 5) focusSlot(idx + 1)
    else if (e.key === 'Home') focusSlot(0)
    else if (e.key === 'End') focusSlot(5)
    else if (e.key === 'Enter' && digits.join('').length === 6) evaluate(digits, true)
  }
  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (isLocked()) return
    const next = sanitizeOtpPaste(e.clipboardData.getData('text'))
    setDigits(next)
    setActiveSlot(Math.min(5, next.filter(Boolean).length))
    evaluate(next, true)
  }

  return {
    digits,
    hasInput: digits.some(Boolean),
    activeSlot,
    setActiveSlot,
    phase,
    isVerifying: phase === 'verifying',
    inputRefs,
    railRef,
    beamRef,
    runPreset,
    setSlotDigit,
    onKeyDown,
    onPaste,
    reset,
  }
}
