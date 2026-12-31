/** Synthesized tactile cues and motion choreography for Kinetic OTP Vault. */
import type { RefObject } from 'react'

function getCtx(ref: RefObject<AudioContext | null>): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ref.current) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    try {
      ref.current = new Ctor()
    } catch {
      return null
    }
  }
  if (ref.current.state === 'suspended') void ref.current.resume().catch(() => {})
  return ref.current
}

export function playOtpKeyTick(ref: RefObject<AudioContext | null>, slotIndex: number): void {
  const ctx = getCtx(ref)
  if (!ctx) return
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(520 + slotIndex * 48, now)
  gain.gain.setValueAtTime(0.055, now)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.05)
}

export function playOtpUnlockChime(ref: RefObject<AudioContext | null>): void {
  const ctx = getCtx(ref)
  if (!ctx) return
  const notes = [523.25, 659.25, 783.99, 1046.5]
  notes.forEach((hz, i) => {
    const t = ctx.currentTime + i * 0.065
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(hz, t)
    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.linearRampToValueAtTime(0.075, t + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.34)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 0.36)
  })
}

export function playOtpRejectThud(ref: RefObject<AudioContext | null>): void {
  const ctx = getCtx(ref)
  if (!ctx) return
  ;[0, 0.11].forEach((offset) => {
    const t = ctx.currentTime + offset
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(165, t)
    osc.frequency.exponentialRampToValueAtTime(72, t + 0.09)
    gain.gain.setValueAtTime(0.07, t)
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.095)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(t)
    osc.stop(t + 0.1)
  })
}

export function sanitizeOtpPaste(raw: string, length = 6): string[] {
  const digits = raw.replace(/\D/g, '').slice(0, length).split('')
  return Array.from({ length }, (_, idx) => digits[idx] ?? '')
}

/** Staggered wave-lift animation and teal light sweep for verified code entry. */
export function playOtpSuccessMotion(
  inputs: (HTMLInputElement | null)[],
  beam: HTMLDivElement | null,
  scaleMs: (base: number) => number,
): void {
  inputs.forEach((el, idx) => {
    el?.animate(
      [
        { transform: 'translateY(0px) scale(1)' },
        { transform: 'translateY(-6px) scale(1.04)' },
        { transform: 'translateY(0px) scale(1)' },
      ],
      { duration: scaleMs(340), delay: scaleMs(idx * 50), easing: 'cubic-bezier(0.22,1,0.36,1)' },
    )
  })
  beam?.animate(
    [
      { transform: 'translateX(-110%)', opacity: 0 },
      { transform: 'translateX(35%)', opacity: 0.9, offset: 0.45 },
      { transform: 'translateX(190%)', opacity: 0 },
    ],
    { duration: scaleMs(520), delay: scaleMs(80), easing: 'ease-out' },
  )
}

/** Short tactile pop animation when entering a single digit. */
export function playOtpSlotPulse(input: HTMLInputElement | null): void {
  input?.animate(
    [{ transform: 'scale(0.92)' }, { transform: 'scale(1.04)' }, { transform: 'scale(1)' }],
    { duration: 150, easing: 'ease-out' },
  )
}

/** Damped horizontal recoil and crimson inline clear sweep for mismatched code entry. */
export function playOtpErrorMotion(
  rail: HTMLDivElement | null,
  beam: HTMLDivElement | null,
  scaleMs: (base: number) => number,
): void {
  rail?.animate(
    [
      { transform: 'translateX(0px)' },
      { transform: 'translateX(-8px)' },
      { transform: 'translateX(7px)' },
      { transform: 'translateX(-4px)' },
      { transform: 'translateX(2px)' },
      { transform: 'translateX(0px)' },
    ],
    { duration: scaleMs(340), easing: 'ease-out' },
  )
  beam?.animate(
    [
      { transform: 'translateX(190%)', opacity: 0 },
      { transform: 'translateX(40%)', opacity: 0.9, offset: 0.45 },
      { transform: 'translateX(-110%)', opacity: 0 },
    ],
    { duration: scaleMs(420), easing: 'ease-in-out' },
  )
}
