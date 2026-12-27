import {
  STONE_SCENE,
  type StoneFlight,
  type StoneFrame,
  type StoneImpact,
  type StonePoint,
  sampleStoneFlight,
} from './stone-skip-physics'

const RIPPLE_LIFE = 0.42
/* Splash droplets: horizontal and upward speed in scene units per second. */
const DROPLETS = [
  [-34, 78],
  [-14, 104],
  [6, 118],
  [24, 96],
  [42, 70],
] as const

/** While aiming: the pull band, the predicted path and every point the stone will touch. */
export function StoneAim({
  pull,
  points,
  impacts,
}: {
  pull: StonePoint
  points: readonly StonePoint[]
  impacts: readonly StoneImpact[]
}) {
  const { rest } = STONE_SCENE
  return (
    <g pointerEvents="none">
      <path
        d={`M${rest.x} ${rest.y}L${pull.x} ${pull.y}`}
        stroke="#fde68a"
        strokeOpacity="0.8"
        strokeLinecap="round"
        strokeWidth="2"
      />
      {points.map((point, index) => (
        <circle
          key={`${point.x}-${point.y}`}
          cx={point.x}
          cy={point.y}
          r="1.6"
          fill="#fff7e0"
          opacity={Math.max(0.15, 0.9 - (index / points.length) * 0.75)}
        />
      ))}
      {impacts.map((impact) => (
        <circle
          key={impact.progress}
          cx={impact.x}
          cy={impact.y}
          r={impact.bounce ? 4.5 : 3}
          fill={impact.bounce ? 'none' : '#fb7185'}
          stroke={impact.bounce ? '#fff7e0' : 'none'}
          strokeWidth="1.5"
        />
      ))}
    </g>
  )
}

/** A short fading trail behind the flying stone. */
export function StoneTrail({ flight, progress }: { flight: StoneFlight; progress: number }) {
  const step = 0.012
  const marks = Array.from({ length: 8 }, (_, index) => progress - (index + 1) * step).filter(
    (at) => at > 0,
  )
  return (
    <g pointerEvents="none">
      {marks.map((at, index) => {
        const frame: StoneFrame = sampleStoneFlight(flight.frames, at)
        if (frame.y > STONE_SCENE.waterLine) return null
        return (
          <circle
            key={at}
            cx={frame.x}
            cy={frame.y}
            r={5 - index * 0.5}
            fill="#ffe7c7"
            opacity={0.28 - index * 0.03}
          />
        )
      })}
    </g>
  )
}

/** Rings and droplets where the stone touches the water, fading with age. */
export function StoneRipples({ flight, progress }: { flight: StoneFlight; progress: number }) {
  return (
    <g pointerEvents="none">
      {flight.impacts.map((impact) => {
        const age = progress - impact.progress
        if (age < 0 || age > RIPPLE_LIFE) return null
        const fade = 1 - age / RIPPLE_LIFE
        const radius = 8 + age * 150
        const seconds = age * flight.duration
        return (
          <g key={impact.progress} opacity={fade}>
            <ellipse
              cx={impact.x}
              cy={impact.y + 1}
              rx={radius}
              ry={radius * 0.16}
              fill="none"
              stroke="#ffe2c4"
              strokeWidth="1.6"
            />
            <ellipse
              cx={impact.x}
              cy={impact.y + 1}
              rx={radius * 0.55}
              ry={radius * 0.09}
              fill="none"
              stroke="#f9a8d4"
              strokeWidth="1.2"
            />
            {DROPLETS.map(([vx, vy]) => {
              const y = impact.y - (vy * seconds - 320 * seconds * seconds)
              if (y > impact.y) return null
              return (
                <circle
                  key={vx}
                  cx={impact.x + vx * seconds}
                  cy={y}
                  r={impact.bounce ? 1.6 : 2.2}
                  fill="#fff1dc"
                />
              )
            })}
          </g>
        )
      })}
    </g>
  )
}
