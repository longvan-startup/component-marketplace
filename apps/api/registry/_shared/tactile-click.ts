/** Short mechanical micro-switch detent & latch click synthesizer for TactileControls. */
import type { RefObject } from 'react'

export function playTactileClick(
  ref: RefObject<AudioContext | null>,
  variant: 'on' | 'off' | 'latch',
): void {
  if (typeof window === 'undefined') return
  if (!ref.current) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return
    try {
      ref.current = new Ctor()
    } catch {
      return
    }
  }
  const ctx = ref.current
  if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = variant === 'latch' ? 'sine' : 'triangle'
  const startHz = variant === 'on' ? 920 : variant === 'latch' ? 680 : 540
  const endHz = variant === 'latch' ? 1040 : 210
  const dur = variant === 'latch' ? 0.14 : 0.028
  osc.frequency.setValueAtTime(startHz, now)
  osc.frequency.exponentialRampToValueAtTime(endHz, now + dur)
  gain.gain.setValueAtTime(0.085, now)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + dur)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + dur + 0.01)
}
