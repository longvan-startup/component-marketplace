/** Subtle tactile Web Audio synthesis for Kinetic OTP Vault (key tick, unlock triad, reject thud). */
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
  gain.gain.setValueAtTime(0.06, now)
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
    gain.gain.linearRampToValueAtTime(0.08, t + 0.015)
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
    gain.gain.setValueAtTime(0.075, t)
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

/** Staggered domino lift + emerald light-beam sweep for valid OTP unlock. */
export function playOtpSuccessMotion(
  inputs: (HTMLInputElement | null)[],
  beam: HTMLDivElement | null,
  scaleMs: (base: number) => number,
): void {
  inputs.forEach((el, idx) => {
    el?.animate(
      [
        { transform: 'translateY(0px) scale(1)' },
        { transform: 'translateY(-10px) scale(1.09)' },
        { transform: 'translateY(0px) scale(1)' },
      ],
      { duration: scaleMs(380), delay: scaleMs(idx * 55), easing: 'cubic-bezier(0.22,1,0.36,1)' },
    )
  })
  beam?.animate(
    [
      { transform: 'translateX(-110%)', opacity: 0 },
      { transform: 'translateX(0%)', opacity: 0.95, offset: 0.45 },
      { transform: 'translateX(120%)', opacity: 0 },
    ],
    { duration: scaleMs(540), delay: scaleMs(90), easing: 'ease-out' },
  )
}

/** Damped horizontal spring recoil + crimson laser sweep for invalid OTP. */
export function playOtpErrorMotion(
  rail: HTMLDivElement | null,
  beam: HTMLDivElement | null,
  scaleMs: (base: number) => number,
): void {
  rail?.animate(
    [
      { transform: 'translateX(0px)' },
      { transform: 'translateX(-11px)' },
      { transform: 'translateX(9px)' },
      { transform: 'translateX(-6px)' },
      { transform: 'translateX(3px)' },
      { transform: 'translateX(0px)' },
    ],
    { duration: scaleMs(380), easing: 'ease-out' },
  )
  beam?.animate(
    [
      { transform: 'translateX(115%)', opacity: 0 },
      { transform: 'translateX(0%)', opacity: 0.95, offset: 0.45 },
      { transform: 'translateX(-115%)', opacity: 0 },
    ],
    { duration: scaleMs(440), easing: 'ease-in-out' },
  )
}
