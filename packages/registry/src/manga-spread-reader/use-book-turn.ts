'use client'

import { type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from 'react'
import { createFrameLoop, prefersReducedMotion } from '../_shared/frame-loop'
import { clampSpreadIndex, easePageTurn } from './spread-logic'

export interface ActiveBookTurn {
  dir: 'next' | 'prev'
  targetIdx: number
  progress: number
}

/** Manages 3D leaf turn animation, pointer corner drag scrubbing, autoplay, and arrow keys. */
export function useBookTurn({
  spreadCount,
  initialSpread,
  turnDurationMs,
  autoplayTick,
  onSpreadChange,
}: {
  spreadCount: number
  initialSpread: number
  turnDurationMs: number
  autoplayTick?: number
  onSpreadChange?: (spreadIndex: number) => void
}) {
  const [spreadIdx, setSpreadIdx] = useState(() => clampSpreadIndex(initialSpread, spreadCount))
  const [turn, setTurn] = useState<ActiveBookTurn | null>(null)
  const [hoverSide, setHoverSide] = useState<'left' | 'right' | null>(null)

  const bookRef = useRef<HTMLDivElement>(null)
  const animRef = useRef<{ cancel: () => void } | null>(null)
  const dragRef = useRef<{ active: boolean; dir: 'next' | 'prev'; targetIdx: number }>({
    active: false,
    dir: 'next',
    targetIdx: 0,
  })
  const turnRef = useRef<ActiveBookTurn | null>(null)
  turnRef.current = turn

  useEffect(() => () => animRef.current?.cancel(), [])

  const animateTurn = (
    dir: 'next' | 'prev',
    targetIdx: number,
    fromP: number,
    toP: number,
    commit: boolean,
  ) => {
    animRef.current?.cancel()
    if (prefersReducedMotion()) {
      setTurn(null)
      if (commit) {
        setSpreadIdx(targetIdx)
        onSpreadChange?.(targetIdx)
      }
      return
    }
    const distance = Math.max(0.15, Math.abs(toP - fromP))
    const durSec = Math.max(0.14, (turnDurationMs / 1000) * distance)
    let elapsed = 0
    const loop = createFrameLoop((dt) => {
      elapsed += dt
      const t = Math.min(1, elapsed / durSec)
      const p = fromP + (toP - fromP) * easePageTurn(t)
      setTurn({ dir, targetIdx, progress: p })
      if (t >= 1) {
        loop.sleep()
        setTurn(null)
        if (commit) {
          setSpreadIdx(targetIdx)
          onSpreadChange?.(targetIdx)
        }
      }
    })
    animRef.current = { cancel: () => loop.sleep() }
    loop.wake()
  }

  const goToSpread = (target: number) => {
    const clamped = clampSpreadIndex(target, spreadCount)
    if (clamped === spreadIdx) return
    const dir = clamped > spreadIdx ? 'next' : 'prev'
    animateTurn(dir, clamped, dir === 'next' ? 0 : 1, dir === 'next' ? 1 : 0, true)
  }

  const triggerTurn = (dir: 'next' | 'prev') => {
    const targetIdx = clampSpreadIndex(spreadIdx + (dir === 'next' ? 1 : -1), spreadCount)
    if (targetIdx === spreadIdx) return
    animateTurn(dir, targetIdx, dir === 'next' ? 0 : 1, dir === 'next' ? 1 : 0, true)
  }

  const autoplayFnRef = useRef<() => void>(() => {})
  autoplayFnRef.current = () => {
    if (spreadCount <= 1) return
    const nextIdx = (spreadIdx + 1) % spreadCount
    const dir = nextIdx > spreadIdx ? 'next' : 'prev'
    animateTurn(dir, nextIdx, dir === 'next' ? 0 : 1, dir === 'next' ? 1 : 0, true)
  }

  useEffect(() => {
    if (!autoplayTick) return
    autoplayFnRef.current()
  }, [autoplayTick])

  const onBookDown = (e: PointerEvent<HTMLDivElement>) => {
    const box = bookRef.current?.getBoundingClientRect()
    if (!box) return
    const relX = (e.clientX - box.left) / box.width
    const dir: 'next' | 'prev' = relX >= 0.5 ? 'next' : 'prev'
    const targetIdx = clampSpreadIndex(spreadIdx + (dir === 'next' ? 1 : -1), spreadCount)
    if (targetIdx === spreadIdx) return
    animRef.current?.cancel()
    dragRef.current = { active: true, dir, targetIdx }
    e.currentTarget.setPointerCapture(e.pointerId)
    setTurn({ dir, targetIdx, progress: Math.max(0.02, Math.min(0.98, 1 - relX)) })
  }

  const onBookMove = (e: PointerEvent<HTMLDivElement>) => {
    const box = bookRef.current?.getBoundingClientRect()
    if (!box) return
    const relX = (e.clientX - box.left) / box.width
    if (!dragRef.current.active) {
      setHoverSide(relX >= 0.72 ? 'right' : relX <= 0.28 ? 'left' : null)
      return
    }
    const p = Math.max(0.01, Math.min(0.99, 1 - relX))
    setTurn({ dir: dragRef.current.dir, targetIdx: dragRef.current.targetIdx, progress: p })
  }

  const onBookUp = () => {
    if (!dragRef.current.active) return
    const { dir, targetIdx } = dragRef.current
    dragRef.current.active = false
    const cur = turnRef.current?.progress ?? (dir === 'next' ? 0 : 1)
    const commit = dir === 'next' ? cur > 0.34 : cur < 0.66
    const goal = commit ? (dir === 'next' ? 1 : 0) : dir === 'next' ? 0 : 1
    animateTurn(dir, targetIdx, cur, goal, commit)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      triggerTurn('next')
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      triggerTurn('prev')
    }
  }

  return {
    bookRef,
    spreadIdx,
    turn,
    hoverSide,
    setHoverSide,
    goToSpread,
    triggerTurn,
    onBookDown,
    onBookMove,
    onBookUp,
    onKeyDown,
  }
}
