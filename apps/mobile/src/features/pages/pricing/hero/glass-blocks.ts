/** The three liquid-glass blocks that float in front of the "Luva Pro" wordmark. */
import type { Shadow } from '../../../../effects/skia-shadow'
import { elasticOut } from '../../../../effects/timeline'
import {
  alpha,
  BLACK,
  CYAN,
  EMERALD,
  FUCHSIA,
  GLASS_EDGE,
  INDIGO,
  SKY,
  VIOLET,
  WHITE,
} from '../../../../theme/scale'

export interface GlassBlock {
  id: string
  /** fractions of the sculpture square */
  x: number
  y: number
  size: number
  z: number
  floatY: number
  rotZ: number
  rotY: number
  duration: number
  delay: number
  backdrop: number
  fill: [string, string, string]
  fillDark: [string, string, string]
  /** the shadow the block casts on the page */
  drop: Shadow
  /** gradient direction across the block */
  from: 'tl' | 'bl' | 'tr'
  glows: Shadow[]
}

/** Back to front, the order they are painted. */
export const GLASS_BLOCKS: readonly GlassBlock[] = [
  {
    id: 'crest',
    x: 0.52,
    y: 0.04,
    size: 0.4,
    z: -34,
    floatY: -7,
    rotZ: 9,
    rotY: 11,
    duration: 3.8,
    delay: 0.7,
    backdrop: 5,
    fill: [alpha(INDIGO[400], 0.24), alpha(WHITE, 0.14), alpha(FUCHSIA[400], 0.16)],
    fillDark: [alpha(VIOLET[600], 0.26), alpha(WHITE, 0.1), alpha(CYAN[400], 0.14)],
    drop: { dy: 12, blur: 28, color: alpha(BLACK, 0.22) },
    from: 'tr',
    glows: [
      { dx: 1.5, dy: 1.5, blur: 4, color: alpha(WHITE, 0.7) },
      { dx: -2, dy: -2, blur: 8, color: alpha(GLASS_EDGE, 0.55) },
      { dx: 2, dy: 2, blur: 6, color: alpha(FUCHSIA[400], 0.25) },
    ],
  },
  {
    id: 'core',
    x: 0.3,
    y: 0.24,
    size: 0.46,
    z: 0,
    floatY: 10,
    rotZ: 6,
    rotY: -12,
    duration: 4.1,
    delay: 0.35,
    backdrop: 3,
    fill: [alpha(VIOLET[400], 0.18), alpha(WHITE, 0.12), alpha(EMERALD[300], 0.16)],
    fillDark: [alpha(VIOLET[500], 0.2), alpha(WHITE, 0.08), alpha(EMERALD[300], 0.14)],
    drop: { dy: 18, blur: 40, color: alpha(BLACK, 0.28) },
    from: 'bl',
    glows: [
      { dx: 2, dy: 1.5, blur: 5, color: alpha(WHITE, 0.82) },
      { dx: -2, dy: -2.5, blur: 8, color: alpha(VIOLET[500], 0.55) },
      { dx: -1, dy: 2, blur: 6, color: alpha(EMERALD[400], 0.32) },
    ],
  },
  {
    id: 'front',
    x: 0.1,
    y: 0.52,
    size: 0.42,
    z: 34,
    floatY: -9,
    rotZ: -7,
    rotY: 14,
    duration: 3.4,
    delay: 0,
    backdrop: 4,
    fill: [alpha(WHITE, 0.24), alpha(VIOLET[300], 0.14), alpha(SKY[300], 0.18)],
    fillDark: [alpha(WHITE, 0.18), alpha(VIOLET[400], 0.14), alpha(CYAN[300], 0.12)],
    drop: { dy: 14, blur: 32, color: alpha(BLACK, 0.24) },
    from: 'tl',
    glows: [
      { dx: 1.5, dy: 1.5, blur: 4, color: alpha(WHITE, 0.75) },
      { dx: -2, dy: -2, blur: 7, color: alpha(VIOLET[400], 0.45) },
      { dx: 2, dy: -2, blur: 6, color: alpha(SKY[400], 0.28) },
    ],
  },
]

/** elastic.out(1, 0.45), the settle after a tap on the wordmark. */
export function pulseEase(p: number): number {
  'worklet'
  return elasticOut(p, 0.45)
}
