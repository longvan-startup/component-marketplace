import { type PointerEvent, useId } from 'react'
import { StoneSkipBackdrop } from './stone-skip-backdrop'
import { StoneAim, StoneRipples, StoneTrail } from './stone-skip-effects'
import {
  STONE_SCENE,
  type StoneFlight,
  type StoneFrame,
  type StoneImpact,
  type StonePoint,
} from './stone-skip-physics'

const noop = () => {}

export interface StoneGuide {
  points: StonePoint[]
  impacts: StoneImpact[]
}

/**
 * The SVG stage: backdrop, aiming guide, trail, ripples and the stone with its
 * shadow on the water. Without handlers it renders as a still poster.
 */
export function StoneSkipScene({
  label,
  fit = 'contain',
  pull = null,
  guide = null,
  flight = null,
  progress = 0,
  stone = { ...STONE_SCENE.rest, rotation: 0 },
  onPointerDown = noop,
  onPointerMove = noop,
  onPointerUp = noop,
  onPointerCancel = noop,
}: {
  label?: string
  /** `cover` fills its box and crops the edges, for posters */
  fit?: 'contain' | 'cover'
  pull?: StonePoint | null
  guide?: StoneGuide | null
  flight?: StoneFlight | null
  progress?: number
  stone?: StoneFrame
  onPointerDown?: (event: PointerEvent<SVGSVGElement>) => void
  onPointerMove?: (event: PointerEvent<SVGSVGElement>) => void
  onPointerUp?: (event: PointerEvent<SVGSVGElement>) => void
  onPointerCancel?: () => void
}) {
  const uid = `luva-stone-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const x = pull?.x ?? stone.x
  const y = pull?.y ?? stone.y
  const height = STONE_SCENE.waterLine - y
  const overWater = x >= STONE_SCENE.waterStart && height > -2
  const shadowScale = Math.max(0.25, 1 - height / 160)

  return (
    <svg
      className="luva-stone-skip__scene"
      viewBox={`0 0 ${STONE_SCENE.width} ${STONE_SCENE.height}`}
      preserveAspectRatio={fit === 'cover' ? 'xMidYMid slice' : undefined}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
    >
      <defs>
        <radialGradient id={`${uid}-stone`} cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#d9d3e3" />
          <stop offset="0.55" stopColor="#77708a" />
          <stop offset="1" stopColor="#36304a" />
        </radialGradient>
      </defs>
      <StoneSkipBackdrop uid={uid} />
      {pull && guide ? (
        <StoneAim pull={pull} points={guide.points} impacts={guide.impacts} />
      ) : null}
      {flight ? <StoneTrail flight={flight} progress={progress} /> : null}
      {flight ? <StoneRipples flight={flight} progress={progress} /> : null}
      {overWater ? (
        <ellipse
          cx={x}
          cy={STONE_SCENE.waterLine + 3}
          rx={15 * shadowScale}
          ry={3 * shadowScale}
          fill="#05040c"
          opacity={0.55 * shadowScale}
        />
      ) : null}
      <g
        data-stone
        className="luva-stone-skip__stone"
        transform={`translate(${x} ${y}) rotate(${stone.rotation})`}
      >
        <circle r="26" fill="transparent" />
        <ellipse rx="15" ry="9.5" fill={`url(#${uid}-stone)`} />
        <path
          d="M-4-9c7-1 14 2 18 7"
          fill="none"
          stroke="#ffd7b0"
          strokeLinecap="round"
          strokeOpacity="0.7"
          strokeWidth="1.5"
        />
      </g>
    </svg>
  )
}
