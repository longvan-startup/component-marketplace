import { memo } from 'react'
import { STONE_SCENE } from './stone-skip-physics'

const W = STONE_SCENE.width
const H = STONE_SCENE.height
const SURFACE = STONE_SCENE.waterLine
const SUN = { x: 352, y: 104 }
/* A few early stars: [x, y, radius]. */
const STARS = [
  [42, 22, 0.9],
  [96, 48, 0.6],
  [168, 18, 0.7],
  [214, 56, 0.5],
  [286, 30, 0.8],
  [402, 16, 0.6],
  [448, 44, 0.9],
  [326, 64, 0.5],
] as const

/* Sun glints on the water: [offset below the surface, half width, opacity]. */
const GLINTS = [
  [6, 30, 0.75],
  [13, 24, 0.6],
  [21, 19, 0.5],
  [31, 14, 0.4],
  [43, 10, 0.3],
  [58, 7, 0.22],
  [76, 5, 0.15],
] as const

/**
 * The still part of the lake at dusk, drawn once: sky, low sun, far hills, the
 * water in cross-section and the near bank. `uid` keeps gradient ids unique when
 * several scenes share a page.
 */
export const StoneSkipBackdrop = memo(function StoneSkipBackdrop({ uid }: { uid: string }) {
  const id = (name: string) => `${uid}-${name}`
  const url = (name: string) => `url(#${id(name)})`
  return (
    <g>
      <defs>
        <linearGradient id={id('sky')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#120d2b" />
          <stop offset="0.42" stopColor="#3a1d5c" />
          <stop offset="0.78" stopColor="#a1426e" />
          <stop offset="1" stopColor="#f59a6b" />
        </linearGradient>
        <radialGradient id={id('glow')}>
          <stop offset="0" stopColor="#ffd9a8" stopOpacity="0.7" />
          <stop offset="1" stopColor="#ffd9a8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={id('sun')} cx="0.4" cy="0.4">
          <stop offset="0" stopColor="#fffbea" />
          <stop offset="1" stopColor="#fdba74" />
        </radialGradient>
        <linearGradient id={id('deep')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5b2a63" />
          <stop offset="0.35" stopColor="#2a1747" />
          <stop offset="1" stopColor="#090718" />
        </linearGradient>
        <linearGradient id={id('bank')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2e1f3d" />
          <stop offset="1" stopColor="#0d0915" />
        </linearGradient>
      </defs>

      <rect width={W} height={SURFACE} fill={url('sky')} />
      {STARS.map(([cx, cy, r]) => (
        <circle key={cx} cx={cx} cy={cy} r={r} fill="#fff4e6" opacity="0.7" />
      ))}
      <circle cx={SUN.x} cy={SUN.y} r="78" fill={url('glow')} />
      <circle cx={SUN.x} cy={SUN.y} r="19" fill={url('sun')} />
      <path
        d={`M0 ${SURFACE}V128c40-10 78-22 122-18 42 4 70 22 116 20 48-2 74-26 128-26 46 0 80 14 114 22V${SURFACE}Z`}
        fill="#4a2152"
      />
      <path
        d={`M150 ${SURFACE}c30-12 62-18 104-16 44 2 70 10 112 8 42-2 76-8 114-4V${SURFACE}Z`}
        fill="#2b1438"
      />

      <rect y={SURFACE} width={W} height={H - SURFACE} fill={url('deep')} />
      <path d={`M0 ${SURFACE + 1}H${W}`} stroke="#ffd2b0" strokeOpacity="0.85" strokeWidth="1.5" />
      {GLINTS.map(([dy, half, opacity]) => (
        <path
          key={dy}
          d={`M${SUN.x - half} ${SURFACE + dy}H${SUN.x + half}`}
          stroke="#ffd9a8"
          strokeLinecap="round"
          strokeOpacity={opacity}
          strokeWidth="2"
        />
      ))}
      <path
        d={`M0 ${H - 18}c60-6 120 4 190-2 70-6 140 4 210-1 32-2 56 0 80 2V${H}H0Z`}
        fill="#07060f"
        opacity="0.8"
      />

      <path
        d={`M0 140c34-6 70-8 104-4 18 2 34 6 46 14 12 34 24 96 46 ${H - 150}H0Z`}
        fill={url('bank')}
      />
      <path
        d="M0 140c34-6 70-8 104-4 18 2 34 6 46 14"
        fill="none"
        stroke="#f2a27a"
        strokeOpacity="0.55"
        strokeWidth="1.5"
      />
      <ellipse cx="38" cy="168" rx="9" ry="5" fill="#241932" />
      <ellipse cx="70" cy="190" rx="6" ry="3.5" fill="#1d1429" />
      <ellipse cx="22" cy="214" rx="11" ry="6" fill="#1a1225" />
    </g>
  )
})
