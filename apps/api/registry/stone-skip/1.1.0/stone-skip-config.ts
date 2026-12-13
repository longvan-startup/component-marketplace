/** Text, timing and pointer helpers shared by the Stone Skip component. */
import type { PointerEvent } from 'react'
import { STONE_SCENE, type StonePoint } from './stone-skip-physics'

export type StoneFlightAnimator = (
  duration: number,
  onUpdate: (progress: number) => void,
  onComplete: () => void,
) => () => void

export interface StoneSkipLabels {
  region: string
  scene: string
  prompt: string
  aiming: string
  flying: string
  settled: string
  throwLabel: string
  resetLabel: string
  skips: string
  best: string
  power: string
}

export const STONE_SKIP_LABELS: StoneSkipLabels = {
  region: 'Stone skipping demo',
  scene: 'A lake at dusk with a stone on the bank to pull back and throw.',
  prompt: 'Pull the stone back and release.',
  aiming: 'Let go to throw. The bright dots show where it will skip.',
  flying: 'The stone is skimming across the lake.',
  settled: 'The stone sank. Pull it back to try again.',
  throwLabel: 'Throw',
  resetLabel: 'Throw again',
  skips: 'Skips',
  best: 'Best',
  power: 'Power',
}

export const REST = { ...STONE_SCENE.rest, rotation: 0 }
export const REST_PULL = { x: STONE_SCENE.rest.x - 58, y: STONE_SCENE.rest.y + 24 }
export const MAX_PULL = 82

export function animateWithFrames(
  duration: number,
  onUpdate: (p: number) => void,
  onDone: () => void,
) {
  const started = performance.now()
  let frameId = 0
  const tick = (now: number) => {
    const progress = Math.min(1, (now - started) / (duration * 1000))
    onUpdate(progress)
    if (progress === 1) onDone()
    else frameId = requestAnimationFrame(tick)
  }
  frameId = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(frameId)
}

export function pointerPoint(event: PointerEvent<SVGSVGElement>): StonePoint {
  const rect = event.currentTarget.getBoundingClientRect()
  return {
    x: ((event.clientX - rect.left) / rect.width) * STONE_SCENE.width,
    y: ((event.clientY - rect.top) / rect.height) * STONE_SCENE.height,
  }
}

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
