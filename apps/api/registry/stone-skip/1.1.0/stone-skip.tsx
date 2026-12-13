'use client'

import { type PointerEvent, useEffect, useRef, useState } from 'react'
import {
  animateWithFrames,
  MAX_PULL,
  pointerPoint,
  REST,
  REST_PULL,
  reducedMotion,
  STONE_SKIP_LABELS,
  type StoneFlightAnimator,
  type StoneSkipLabels,
} from './stone-skip-config'
import { StoneSkipHud } from './stone-skip-hud'
import {
  clampStonePull,
  predictStonePath,
  type StoneFlight,
  type StoneFrame,
  type StonePoint,
  sampleStoneFlight,
  simulateStoneThrow,
} from './stone-skip-physics'
import { type StoneGuide, StoneSkipScene } from './stone-skip-scene'
import './stone-skip.css'

export type { StoneFlightAnimator, StoneSkipLabels } from './stone-skip-config'

export { STONE_SKIP_LABELS } from './stone-skip-config'

type Phase = 'ready' | 'dragging' | 'flying' | 'settled'

export function StoneSkip({
  power = 100,
  skips = 3,
  animateFlight = animateWithFrames,
  labels: labelOverrides,
  prompt,
  throwLabel,
  resetLabel,
}: {
  /** Throw strength, 50 to 160. */
  power?: number
  /** Most skips one throw may make, 0 to 4. */
  skips?: number
  animateFlight?: StoneFlightAnimator
  labels?: Partial<StoneSkipLabels>
  /** @deprecated use `labels.prompt` */
  prompt?: string
  /** @deprecated use `labels.throwLabel` */
  throwLabel?: string
  /** @deprecated use `labels.resetLabel` */
  resetLabel?: string
}) {
  const labels = { ...STONE_SKIP_LABELS, ...labelOverrides }
  if (prompt) labels.prompt = prompt
  if (throwLabel) labels.throwLabel = throwLabel
  if (resetLabel) labels.resetLabel = resetLabel

  const [phase, setPhase] = useState<Phase>('ready')
  const [pull, setPull] = useState<StonePoint | null>(null)
  const [guide, setGuide] = useState<StoneGuide | null>(null)
  const [flight, setFlight] = useState<StoneFlight | null>(null)
  const [progress, setProgress] = useState(0)
  const [stone, setStone] = useState<StoneFrame>(REST)
  const [best, setBest] = useState(0)
  const pointerId = useRef<number | null>(null)
  const cancelFlight = useRef<(() => void) | null>(null)

  useEffect(() => () => cancelFlight.current?.(), [])

  const aim = (point: StonePoint) => {
    const next = clampStonePull(point, MAX_PULL)
    setPull(next)
    setGuide(predictStonePath(next, power, skips))
  }

  const launch = (point: StonePoint) => {
    cancelFlight.current?.()
    const next = simulateStoneThrow(point, power, skips)
    setFlight(next)
    setPull(null)
    setGuide(null)
    setPhase('flying')
    setProgress(0)
    setStone(REST)
    const land = () => {
      setPhase('settled')
      setBest((current) => Math.max(current, next.skips))
      cancelFlight.current = null
    }
    if (reducedMotion()) {
      setStone(sampleStoneFlight(next.frames, 1))
      setProgress(1)
      return land()
    }
    cancelFlight.current = animateFlight(
      next.duration,
      (value) => {
        setProgress(value)
        setStone(sampleStoneFlight(next.frames, value))
      },
      land,
    )
  }

  const handlePointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (phase === 'dragging' || phase === 'flying') return
    if (!(event.target instanceof Element) || !event.target.closest('[data-stone]')) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    pointerId.current = event.pointerId
    setStone(REST)
    setFlight(null)
    setProgress(0)
    setPhase('dragging')
    aim(pointerPoint(event))
  }

  const handlePointerUp = (event: PointerEvent<SVGSVGElement>) => {
    if (pointerId.current !== event.pointerId) return
    pointerId.current = null
    const final = clampStonePull(pointerPoint(event), MAX_PULL)
    if (Math.hypot(final.x - REST.x, final.y - REST.y) < 14) {
      setPull(null)
      setGuide(null)
      setPhase('ready')
      return
    }
    launch(final)
  }

  const cancelDrag = () => {
    pointerId.current = null
    setPull(null)
    setGuide(null)
    setPhase('ready')
  }

  const passed = flight
    ? flight.impacts.filter((i) => i.bounce && i.progress <= progress).length
    : 0
  const tension = pull ? Math.hypot(pull.x - REST.x, pull.y - REST.y) / MAX_PULL : 0
  const status = {
    ready: labels.prompt,
    dragging: labels.aiming,
    flying: labels.flying,
    settled: labels.settled,
  }[phase]

  return (
    <section className="luva-stone-skip" aria-label={labels.region}>
      <div className="luva-stone-skip__stage">
        <StoneSkipScene
          label={labels.scene}
          pull={pull}
          guide={guide}
          flight={flight}
          progress={progress}
          stone={stone}
          onPointerDown={handlePointerDown}
          onPointerMove={(event) =>
            pointerId.current === event.pointerId && aim(pointerPoint(event))
          }
          onPointerUp={handlePointerUp}
          onPointerCancel={cancelDrag}
        />
        <StoneSkipHud
          labels={labels}
          skips={
            phase === 'dragging' ? (guide?.impacts.filter((i) => i.bounce).length ?? 0) : passed
          }
          best={best}
          live={phase === 'flying'}
          tension={phase === 'dragging' ? tension : null}
        />
      </div>
      <div className="luva-stone-skip__bar">
        <p className="luva-stone-skip__status" role="status" aria-live="polite">
          {status}
        </p>
        <button
          className="luva-stone-skip__throw"
          type="button"
          disabled={phase === 'dragging' || phase === 'flying'}
          onClick={() => launch(REST_PULL)}
        >
          {phase === 'ready' ? labels.throwLabel : labels.resetLabel}
        </button>
      </div>
    </section>
  )
}
