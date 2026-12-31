/** Pure hold-progress physics stepper and synthesized tactile audio cues for HoldToConfirm. */
import type { MutableRefObject } from 'react'

export type HoldScenario = 'delete' | 'deploy' | 'transfer'
export type HoldAudioCue = 'tick' | 'recoil' | 'confirm'

const RECOIL_MS = 240

/** Advances or recoils a 0..1 hold gauge deterministically over `dtMs`. */
export function stepHoldProgress(
  currentPct: number,
  holding: boolean,
  dtMs: number,
  durationMs: number,
): { pct: number; latched: boolean } {
  const step = Math.max(0, Math.min(dtMs, 50))
  if (holding) {
    const next = Math.min(1, currentPct + step / Math.max(300, durationMs))
    return { pct: next, latched: next >= 1 }
  }
  const next = Math.max(0, currentPct - step / RECOIL_MS)
  return { pct: next, latched: false }
}

/** Synthesizes tactile ratchet ticks, soft recoil thud, and crisp dual-tone confirm latch. */
export function playHoldAudio(
  ctxRef: MutableRefObject<AudioContext | null>,
  cue: HoldAudioCue,
  progress = 0.5,
): void {
  if (typeof window === 'undefined') return
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctx) return
  try {
    if (!ctxRef.current) ctxRef.current = new Ctx()
    const ctx = ctxRef.current
    if (ctx.state === 'suspended') void ctx.resume()
    const now = ctx.currentTime

    const beep = (freq: number, endFreq: number, dur: number, vol: number, delay = 0) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = cue === 'confirm' ? 'sine' : 'triangle'
      osc.frequency.setValueAtTime(freq, now + delay)
      osc.frequency.exponentialRampToValueAtTime(Math.max(80, endFreq), now + delay + dur)
      gain.gain.setValueAtTime(vol, now + delay)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + delay)
      osc.stop(now + delay + dur + 0.01)
    }

    if (cue === 'tick') {
      const hz = 520 + Math.min(1, Math.max(0, progress)) * 680
      beep(hz, hz * 0.65, 0.024, 0.065)
    } else if (cue === 'recoil') {
      beep(240, 130, 0.06, 0.07)
    } else {
      beep(880, 880, 0.09, 0.085, 0)
      beep(1318.5, 1318.5, 0.14, 0.09, 0.055)
    }
  } catch {
    // Ignore restricted autoplay contexts
  }
}

/** Returns true when a callback return value exposes a callable `.then`. */
export function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    value !== null &&
    (typeof value === 'object' || typeof value === 'function') &&
    typeof (value as { then?: unknown }).then === 'function'
  )
}

export interface ConfirmDispatchCallbacks {
  onPending: () => void
  onResolved: () => void
  onRejected: () => void
}

/** Runs sync or async `onConfirm`, routing pending, resolved, and rejected outcomes safely. */
export function dispatchHoldConfirm(
  handler: (() => void | Promise<void>) | undefined,
  callbacks: ConfirmDispatchCallbacks,
): void {
  if (!handler) {
    callbacks.onResolved()
    return
  }
  let result: void | Promise<void>
  try {
    result = handler()
  } catch {
    callbacks.onRejected()
    return
  }
  if (isPromiseLike(result)) {
    callbacks.onPending()
    result.then(callbacks.onResolved, callbacks.onRejected)
    return
  }
  callbacks.onResolved()
}
