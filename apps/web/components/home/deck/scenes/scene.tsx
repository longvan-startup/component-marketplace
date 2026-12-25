'use client'

/**
 * Frame of the large drawings on the home cards. A drawing is 358 wide,
 * the width of a card on a 390px screen, and scales with the card. apps/mobile keeps
 * the same drawings in features/explore/deck/scenes.
 */
import { createContext, type ReactNode, useContext, useId, useRef } from 'react'
import { type GsapScopeApi, useGsapScope } from '../../../../lib/gsap'
import { observeMotion } from '../../../../lib/viewport-motion'

export type PlayScene = (api: GsapScopeApi) => gsap.core.Animation[]

/* id of the blur that the shadows of a drawing share */
const BlurId = createContext('')

export function Scene({
  height,
  play,
  children,
}: {
  height: number
  play: PlayScene
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const blur = useId()
  useGsapScope(ref, (api) => observeMotion(api.scope, play(api)))
  return (
    <div ref={ref} className="absolute inset-0">
      <svg viewBox={`0 0 358 ${height}`} aria-hidden="true" className="size-full overflow-visible">
        <filter id={blur} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <BlurId value={blur}>{children}</BlurId>
      </svg>
    </div>
  )
}

/** Soft shadow of a round box, drawn as its own shape so the box itself stays sharp. */
export function Shadow({
  x,
  y,
  width,
  height,
  radius,
}: Record<'x' | 'y' | 'width' | 'height' | 'radius', number>) {
  return (
    <rect
      x={x}
      y={y + 16}
      width={width}
      height={height}
      rx={radius}
      fill={INK}
      opacity={0.38}
      filter={`url(#${useContext(BlurId)})`}
    />
  )
}

export type BarProps = { x: number; y: number; width: number; fill: string; opacity?: number }

/** A line of text, drawn as a round bar. */
export function Bar({ x, y, width, fill, opacity }: BarProps) {
  return <rect x={x} y={y} width={width} height={14} rx={7} fill={fill} opacity={opacity} />
}

export const INK = 'var(--color-violet-ink)'
export const LILAC = 'var(--color-violet-300)'
export const SOFT = 'var(--color-violet-400)'
export const MID = 'var(--color-violet-500)'
export const VIOLET = 'var(--color-violet-600)'
export const DEEP = 'var(--color-violet-800)'
