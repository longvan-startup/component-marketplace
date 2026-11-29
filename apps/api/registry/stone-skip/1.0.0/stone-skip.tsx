'use client'

import { type PointerEvent, useEffect, useRef, useState } from 'react'
import {
  clampStonePull,
  STONE_SCENE,
  type StoneFlight,
  type StoneFrame,
  type StonePoint,
  sampleStoneFlight,
  simulateStoneThrow,
} from './stone-skip-physics'
import { StoneSkipScene } from './stone-skip-scene'
import './stone-skip.css'

type StoneSkipPhase = 'ready' | 'dragging' | 'flying' | 'settled'

export type StoneFlightAnimator = (
  duration: number,
  onUpdate: (progress: number) => void,
  onComplete: () => void,
) => () => void

const REST_PULL = { x: STONE_SCENE.rest.x - 58, y: STONE_SCENE.rest.y + 24 }

function animateWithFrames(
  duration: number,
  onUpdate: (progress: number) => void,
  onComplete: () => void,
): () => void {
  const started = performance.now()
  let frameId = 0
  const tick = (now: number) => {
    const progress = Math.min(1, (now - started) / (duration * 1000))
    onUpdate(progress)
    if (progress === 1) onComplete()
    else frameId = requestAnimationFrame(tick)
  }
  frameId = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(frameId)
}

function pointerPoint(event: PointerEvent<SVGSVGElement>): StonePoint {
  const rect = event.currentTarget.getBoundingClientRect()
  return {
    x: ((event.clientX - rect.left) / rect.width) * STONE_SCENE.width,
    y: ((event.clientY - rect.top) / rect.height) * STONE_SCENE.height,
  }
}

export function StoneSkip({
  power = 100,
  skips = 2,
  animateFlight = animateWithFrames,
  prompt = 'Kéo viên đá lùi rồi thả.',
  throwLabel = 'Ném thử',
  resetLabel = 'Ném lại',
}: {
  power?: number
  skips?: number
  animateFlight?: StoneFlightAnimator
  prompt?: string
  throwLabel?: string
  resetLabel?: string
}) {
  const [phase, setPhase] = useState<StoneSkipPhase>('ready')
  const [pull, setPull] = useState<StonePoint | null>(null)
  const [flight, setFlight] = useState<StoneFlight | null>(null)
  const [progress, setProgress] = useState(0)
  const [stone, setStone] = useState<StoneFrame>({
    ...STONE_SCENE.rest,
    rotation: 0,
  })
  const pointerId = useRef<number | null>(null)
  const cancelFlight = useRef<(() => void) | null>(null)

  useEffect(() => () => cancelFlight.current?.(), [])

  const launch = (point: StonePoint) => {
    cancelFlight.current?.()
    const nextFlight = simulateStoneThrow(point, power, skips)
    setFlight(nextFlight)
    setPull(null)
    setPhase('flying')
    setProgress(0)
    setStone({ ...STONE_SCENE.rest, rotation: 0 })

    const reducedMotion =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) {
      setStone(sampleStoneFlight(nextFlight.frames, 1))
      setProgress(1)
      setPhase('settled')
      return
    }

    cancelFlight.current = animateFlight(
      nextFlight.duration,
      (nextProgress) => {
        setProgress(nextProgress)
        setStone(sampleStoneFlight(nextFlight.frames, nextProgress))
      },
      () => {
        setPhase('settled')
        cancelFlight.current = null
      },
    )
  }

  const handlePointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (phase !== 'ready' && phase !== 'settled') return
    if (!(event.target instanceof Element) || !event.target.closest('[data-stone]')) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    pointerId.current = event.pointerId
    cancelFlight.current?.()
    setStone({ ...STONE_SCENE.rest, rotation: 0 })
    setPull(clampStonePull(pointerPoint(event)))
    setFlight(null)
    setProgress(0)
    setPhase('dragging')
  }

  const handlePointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (pointerId.current !== event.pointerId) return
    setPull(clampStonePull(pointerPoint(event)))
  }

  const handlePointerUp = (event: PointerEvent<SVGSVGElement>) => {
    if (pointerId.current !== event.pointerId) return
    pointerId.current = null
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    const finalPull = clampStonePull(pointerPoint(event))
    if (Math.hypot(finalPull.x - STONE_SCENE.rest.x, finalPull.y - STONE_SCENE.rest.y) < 14) {
      setPull(null)
      setPhase('ready')
      return
    }
    launch(finalPull)
  }

  const status =
    phase === 'dragging'
      ? 'Thả để ném đá vào dòng nước.'
      : phase === 'flying'
        ? 'Viên đá đang lướt trên mặt nước.'
        : phase === 'settled'
          ? 'Viên đá đã chạm nước.'
          : prompt

  return (
    <section className="luva-stone-skip" aria-label="Demo ném đá qua suối">
      <StoneSkipScene
        pull={pull}
        flight={flight}
        progress={progress}
        stone={stone}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          pointerId.current = null
          setPull(null)
          setPhase('ready')
        }}
      />
      <p className="luva-stone-skip__status" role="status" aria-live="polite">
        {status}
      </p>
      <button
        className="luva-stone-skip__throw"
        type="button"
        disabled={phase === 'dragging' || phase === 'flying'}
        onClick={() => launch(REST_PULL)}
      >
        {phase === 'ready' ? throwLabel : resetLabel}
      </button>
    </section>
  )
}
