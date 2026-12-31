'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createFrameLoop, prefersReducedMotion } from '../_shared/frame-loop'

const AUTOPLAY_SNAPS = [15, 85, 50] as const

export function clampCurtain(pct: number) {
  return Math.max(4, Math.min(96, pct))
}

interface UseMonoCurtainOptions {
  effectivePos: number
  isControlled: boolean
  autoplayTick?: number
  hideControls: boolean
  onPositionChange?: (pos: number) => void
}

export function useMonoCurtain({
  effectivePos,
  isControlled,
  autoplayTick,
  hideControls,
  onPositionChange,
}: UseMonoCurtainOptions) {
  const [readout, setReadout] = useState(Math.round(effectivePos))
  const bwRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<HTMLDivElement>(null)
  const needleRef = useRef<HTMLSpanElement>(null)
  const physRef = useRef({ cur: effectivePos, target: effectivePos, dragging: false })
  const loopRef = useRef<{ wake: () => void; sleep: () => void } | null>(null)
  const onPositionChangeRef = useRef(onPositionChange)

  useEffect(() => {
    onPositionChangeRef.current = onPositionChange
  }, [onPositionChange])

  const paint = useCallback((pct: number) => {
    const clamped = clampCurtain(pct)
    const left = `${clamped.toFixed(2)}%`
    if (bwRef.current) bwRef.current.style.clipPath = `inset(0 ${(100 - clamped).toFixed(2)}% 0 0)`
    if (lineRef.current) lineRef.current.style.left = left
    if (needleRef.current) needleRef.current.style.left = left
    setReadout(Math.round(clamped))
  }, [])

  const animateTo = useCallback(
    (next: number) => {
      const clamped = clampCurtain(next)
      physRef.current.target = clamped
      if (prefersReducedMotion()) {
        physRef.current.cur = clamped
        paint(clamped)
      } else {
        loopRef.current?.wake()
      }
    },
    [paint],
  )

  const handleUserJump = useCallback(
    (next: number) => {
      const clamped = clampCurtain(next)
      const rounded = Math.round(clamped)
      if (isControlled) {
        if (rounded !== Math.round(effectivePos)) {
          onPositionChangeRef.current?.(rounded)
        }
        return
      }
      const prevRounded = Math.round(physRef.current.target)
      animateTo(clamped)
      if (rounded !== prevRounded) {
        onPositionChangeRef.current?.(rounded)
      }
    },
    [isControlled, effectivePos, animateTo],
  )

  useEffect(() => {
    animateTo(effectivePos)
  }, [effectivePos, animateTo])

  useEffect(() => {
    if (!autoplayTick || isControlled) return
    const next = AUTOPLAY_SNAPS[(autoplayTick - 1) % AUTOPLAY_SNAPS.length] ?? 50
    animateTo(next)
  }, [autoplayTick, isControlled, animateTo])

  useEffect(() => {
    if (!hideControls && needleRef.current) {
      needleRef.current.style.left = `${physRef.current.cur.toFixed(2)}%`
    }
  }, [hideControls])

  useEffect(() => {
    const loop = createFrameLoop(() => {
      const s = physRef.current
      const diff = s.target - s.cur
      s.cur += diff * (s.dragging ? 0.45 : 0.16)
      if (!s.dragging && Math.abs(diff) < 0.08) {
        s.cur = s.target
        paint(s.cur)
        loop.sleep()
        return
      }
      paint(s.cur)
    })
    loopRef.current = loop
    paint(physRef.current.cur)
    return () => loop.sleep()
  }, [paint])

  return { readout, bwRef, lineRef, needleRef, physRef, handleUserJump }
}
