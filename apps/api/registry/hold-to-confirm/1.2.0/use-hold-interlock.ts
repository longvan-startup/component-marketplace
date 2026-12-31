/** Async-safe hold interlock hook for HoldToConfirm. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { createFrameLoop } from '@/lib/luva/frame-loop'
import { dispatchHoldConfirm, playHoldAudio, stepHoldProgress } from './hold-confirm-audio'

const TICK_THRESHOLDS = [0.25, 0.5, 0.75] as const

/** Manages spring-recoil hold timing, ratchet audio ticks, and async confirmation states. */
export function useHoldInterlock(
  holdDuration: number,
  soundOn: boolean,
  autoplayPhase?: 'idle' | 'charge' | 'reset',
  onConfirm?: () => void | Promise<void>,
) {
  const [pct, setPct] = useState(0)
  const [holding, setHolding] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [locked, setLocked] = useState(false)
  const [earlyRelease, setEarlyRelease] = useState(false)
  const [error, setError] = useState(false)
  const [recoilFlash, setRecoilFlash] = useState(false)

  const mountedRef = useRef(true)
  const audioRef = useRef<AudioContext | null>(null)
  const soundRef = useRef(soundOn)
  soundRef.current = soundOn
  const onConfirmRef = useRef(onConfirm)
  onConfirmRef.current = onConfirm
  const stateRef = useRef({
    holding: false,
    confirming: false,
    pct: 0,
    locked: false,
    tick: 0,
    attempt: 0,
    resetOnNextStart: false,
    dur: holdDuration,
  })
  stateRef.current.dur = holdDuration
  const loopRef = useRef<{ wake: () => void; sleep: () => void } | null>(null)
  const recoilTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const reset = useCallback(() => {
    const s = stateRef.current
    s.attempt += 1
    Object.assign(s, {
      holding: false,
      confirming: false,
      pct: 0,
      locked: false,
      tick: 0,
      resetOnNextStart: false,
    })
    setHolding(false)
    setConfirming(false)
    setLocked(false)
    setPct(0)
    setEarlyRelease(false)
    setError(false)
    setRecoilFlash(false)
    loopRef.current?.sleep()
  }, [])

  useEffect(() => {
    mountedRef.current = true
    const loop = createFrameLoop((dt) => {
      const s = stateRef.current
      if (s.locked || s.confirming) return loop.sleep()
      const next = stepHoldProgress(s.pct, s.holding, Math.min(dt, 0.05) * 1000, s.dur)
      s.pct = next.pct
      const threshold = TICK_THRESHOLDS[s.tick]
      if (s.holding && threshold !== undefined && s.pct >= threshold) {
        s.tick += 1
        if (soundRef.current) playHoldAudio(audioRef, 'tick', s.pct)
      }
      if (next.latched) {
        s.holding = false
        s.pct = 1
        setHolding(false)
        setEarlyRelease(false)
        setError(false)
        setPct(1)
        const attempt = ++s.attempt
        let isAsync = false
        dispatchHoldConfirm(onConfirmRef.current, {
          onPending: () => {
            isAsync = true
            if (!mountedRef.current || s.attempt !== attempt) return
            s.confirming = true
            setConfirming(true)
          },
          onResolved: () => {
            if (!mountedRef.current || s.attempt !== attempt) return
            s.confirming = false
            s.locked = true
            setConfirming(false)
            setLocked(true)
            setError(false)
            setPct(1)
            if (soundRef.current) playHoldAudio(audioRef, 'confirm', 1)
          },
          onRejected: () => {
            if (!mountedRef.current || s.attempt !== attempt) return
            s.confirming = false
            s.locked = false
            s.holding = false
            s.tick = 0
            s.resetOnNextStart = true
            setConfirming(false)
            setLocked(false)
            setHolding(false)
            setEarlyRelease(false)
            setError(true)
            setRecoilFlash(true)
            if (soundRef.current) playHoldAudio(audioRef, 'recoil', 1)
            if (recoilTimerRef.current) clearTimeout(recoilTimerRef.current)
            recoilTimerRef.current = setTimeout(() => {
              if (mountedRef.current) setRecoilFlash(false)
            }, 180)
            loop.wake()
          },
        })
        if (isAsync || s.locked) return loop.sleep()
        return
      }
      setPct(s.pct)
      if (!s.holding && s.pct <= 0) {
        s.tick = 0
        s.resetOnNextStart = false
        loop.sleep()
      }
    })
    loopRef.current = loop
    return () => {
      mountedRef.current = false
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
    const s = stateRef.current
    if (s.locked || s.confirming) return
    if (s.resetOnNextStart) {
      s.pct = 0
      s.tick = 0
      s.resetOnNextStart = false
      setPct(0)
    }
    s.holding = true
    setHolding(true)
    setEarlyRelease(false)
    setError(false)
    setRecoilFlash(false)
    loopRef.current?.wake()
  }

  const onEnd = () => {
    const s = stateRef.current
    if (!s.holding || s.confirming) return
    s.holding = false
    setHolding(false)
    if (!s.locked && s.pct > 0.08) {
      setEarlyRelease(true)
      setRecoilFlash(true)
      if (soundRef.current) playHoldAudio(audioRef, 'recoil', s.pct)
      if (recoilTimerRef.current) clearTimeout(recoilTimerRef.current)
      recoilTimerRef.current = setTimeout(() => {
        if (mountedRef.current) setRecoilFlash(false)
      }, 180)
    }
    loopRef.current?.wake()
  }

  return {
    pct,
    holding,
    confirming,
    locked,
    earlyRelease,
    error,
    recoilFlash,
    onStart,
    onEnd,
    reset,
  }
}
