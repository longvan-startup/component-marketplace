import type { PointerEvent } from 'react'
import {
  STONE_SCENE,
  type StoneFlight,
  type StoneFrame,
  type StonePoint,
} from './stone-skip-physics'

export function StoneSkipScene({
  pull,
  flight,
  progress,
  stone,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
}: {
  pull: StonePoint | null
  flight: StoneFlight | null
  progress: number
  stone: StoneFrame
  onPointerDown: (event: PointerEvent<SVGSVGElement>) => void
  onPointerMove: (event: PointerEvent<SVGSVGElement>) => void
  onPointerUp: (event: PointerEvent<SVGSVGElement>) => void
  onPointerCancel: () => void
}) {
  return (
    <svg
      className="luva-stone-skip__scene"
      viewBox={`0 0 ${STONE_SCENE.width} ${STONE_SCENE.height}`}
      role="img"
      aria-label="Bờ suối có một viên đá để kéo lùi rồi ném xuống nước."
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
    >
      <rect width={STONE_SCENE.width} height={STONE_SCENE.height} fill="#e7e5dd" />
      <path d="M0 0h480v142c-75 8-135 15-206 7-92-10-154 9-274 57V0Z" fill="#f1efe9" />
      <path
        d="M0 190c60-35 111-52 169-42 66 11 107 4 161-3 55-8 101-4 150 3v152H0Z"
        fill="#d0c5af"
      />
      <path d="M142 154c72-8 127 7 203 1 51-4 91-1 135 7v138H142Z" fill="#527d82" />
      <path
        d="M142 154c72-8 127 7 203 1 51-4 91-1 135 7"
        fill="none"
        stroke="#345f66"
        strokeWidth="3"
      />
      <path
        d="M172 190c54-7 96 8 147 2m-115 35c58-8 101 7 151 0m-75 35c43-4 75 6 112 0"
        fill="none"
        stroke="#8ab0a8"
        strokeLinecap="round"
        strokeWidth="2"
        opacity="0.68"
      />
      <path
        d="M22 194c44-22 83-37 127-41"
        fill="none"
        stroke="#b6a88f"
        strokeLinecap="round"
        strokeWidth="5"
      />
      {pull ? (
        <path
          d={`M${STONE_SCENE.rest.x} ${STONE_SCENE.rest.y} Q${(pull.x + STONE_SCENE.rest.x) / 2} ${pull.y - 10} ${pull.x} ${pull.y}`}
          fill="none"
          stroke="#7c3aed"
          strokeDasharray="4 6"
          strokeLinecap="round"
          strokeWidth="2"
        />
      ) : null}
      {flight?.impacts.map((impact) => {
        const age = progress - impact.progress
        if (age < 0 || age > 0.42) return null
        const radius = 9 + age * 155
        const opacity = Math.max(0, 1 - age / 0.42)
        return (
          <g key={impact.progress} opacity={opacity}>
            <ellipse
              cx={impact.x}
              cy={impact.y}
              rx={radius}
              ry={radius * 0.18}
              fill="none"
              stroke="#d5e4d8"
              strokeWidth="2"
            />
            <ellipse
              cx={impact.x}
              cy={impact.y}
              rx={radius * 0.58}
              ry={radius * 0.11}
              fill="none"
              stroke="#a9c9bd"
              strokeWidth="1.5"
            />
          </g>
        )
      })}
      <g
        data-stone
        className="luva-stone-skip__stone"
        transform={`translate(${pull?.x ?? stone.x} ${pull?.y ?? stone.y}) rotate(${stone.rotation})`}
      >
        <ellipse
          className="luva-stone-skip__stone-shape"
          cx="0"
          cy="0"
          rx="15"
          ry="10"
          fill="#77766e"
          stroke="#595950"
          strokeWidth="1.5"
        />
        <path
          d="M-8-2c4-5 10-5 14-3"
          fill="none"
          stroke="#aaa89c"
          strokeLinecap="round"
          strokeWidth="2"
        />
      </g>
    </svg>
  )
}
