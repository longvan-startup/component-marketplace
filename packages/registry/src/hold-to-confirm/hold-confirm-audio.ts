/** Pure hold-progress physics stepper, hook, and rising tension Web Audio cues for HoldToConfirm. */
import { type MutableRefObject, useCallback, useEffect, useRef, useState } from 'react'
import { createFrameLoop } from '../_shared/frame-loop'

export type HoldScenario = 'delete' | 'deploy' | 'transfer'
export type HoldAudioCue = 'tick' | 'recoil' | 'confirm'

const RECOIL_MS = 240
const TICK_THRESHOLDS = [0.25, 0.5, 0.75] as const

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

/** Manages spring-recoil hold timing, ratchet audio ticks, and early-release feedback. */
export function useHoldInterlock(
  holdDuration: number,
  soundOn: boolean,
  autoplayPhase?: 'idle' | 'charge' | 'reset',
) {
  const [pct, setPct] = useState(0)
  const [holding, setHolding] = useState(false)
  const [locked, setLocked] = useState(false)
  const [earlyRelease, setEarlyRelease] = useState(false)
  const [recoilFlash, setRecoilFlash] = useState(false)

  const audioRef = useRef<AudioContext | null>(null)
  const soundRef = useRef(soundOn)
  soundRef.current = soundOn
  const stateRef = useRef({ holding: false, pct: 0, locked: false, tick: 0, dur: holdDuration })
  stateRef.current.dur = holdDuration
  const loopRef = useRef<{ wake: () => void; sleep: () => void } | null>(null)
  const recoilTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const reset = useCallback(() => {
    Object.assign(stateRef.current, { holding: false, pct: 0, locked: false, tick: 0 })
    setHolding(false)
    setLocked(false)
    setPct(0)
    setEarlyRelease(false)
    setRecoilFlash(false)
    loopRef.current?.sleep()
  }, [])

  useEffect(() => {
    const loop = createFrameLoop((dt) => {
      const s = stateRef.current
      if (s.locked) return loop.sleep()
      const next = stepHoldProgress(s.pct, s.holding, Math.min(dt, 0.05) * 1000, s.dur)
      s.pct = next.pct
      const threshold = TICK_THRESHOLDS[s.tick]
      if (s.holding && threshold !== undefined && s.pct >= threshold) {
        s.tick += 1
        if (soundRef.current) playHoldAudio(audioRef, 'tick', s.pct)
      }
      if (next.latched) {
        s.locked = true
        s.holding = false
        setHolding(false)
        setLocked(true)
        setEarlyRelease(false)
        setPct(1)
        if (soundRef.current) playHoldAudio(audioRef, 'confirm', 1)
        return loop.sleep()
      }
      setPct(s.pct)
      if (!s.holding && s.pct <= 0) {
        s.tick = 0
        loop.sleep()
      }
    })
    loopRef.current = loop
    return () => {
      loop.sleep()
      if (recoilTimerRef.current) clearTimeout(recoilTimerRef.current)
    }
  }, [])

  useEffect(() => {
    if (autoplayPhase === 'charge') {
      reset()
      stateRef.current.holding = true
      setHolding(true)
      loopRef.current?.wake()
    } else if (autoplayPhase === 'reset') {
      reset()
    }
  }, [autoplayPhase, reset])

  const onStart = () => {
    if (stateRef.current.locked) return
    stateRef.current.holding = true
    setHolding(true)
    setEarlyRelease(false)
    setRecoilFlash(false)
    loopRef.current?.wake()
  }

  const onEnd = () => {
    const s = stateRef.current
    if (!s.holding) return
    s.holding = false
    setHolding(false)
    if (!s.locked && s.pct > 0.08) {
      setEarlyRelease(true)
      setRecoilFlash(true)
      if (soundRef.current) playHoldAudio(audioRef, 'recoil', s.pct)
      if (recoilTimerRef.current) clearTimeout(recoilTimerRef.current)
      recoilTimerRef.current = setTimeout(() => setRecoilFlash(false), 180)
    }
    loopRef.current?.wake()
  }

  return { pct, holding, locked, earlyRelease, recoilFlash, onStart, onEnd, reset }
}
