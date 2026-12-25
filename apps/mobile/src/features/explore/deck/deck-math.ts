/**
 * The home cards on phones: each card stops near the top of the screen and the
 * next one slides up over it, while the card under it shrinks, turns and leans
 * back. Same numbers as apps/web components/home/deck/deck-math.ts.
 */

export interface CoveredPose {
  scale: number
  /** turn in the plane of the screen, in degrees */
  rotate: number
  /** lean away from the viewer around the top edge, in degrees */
  lean: number
  /** move down at the very end, in px */
  drop: number
}

/** Viewing distance in card heights: closer, and the lower corners of a tall card
    show beside the card that covers it. */
export const VIEW_DISTANCE = 6

const SHRINK = 0.43
const TURN = 5
const LEAN = 50
/* the raised corner of a turned card must not show above the card that covers it */
const DROP = 18
const DROP_FROM = 0.8

/** How much of a card is covered, 0 to 1, once it was scrolled `past` px beyond its stop. */
export function coveredShare(past: number, step: number): number {
  'worklet'
  return step > 0 ? Math.min(1, Math.max(0, past / step)) : 0
}

/** The look of a card while the next one covers it; the top edge stays in place. */
export function coveredPose(share: number): CoveredPose {
  'worklet'
  return {
    scale: 1 - SHRINK * share,
    rotate: TURN * share,
    lean: LEAN * Math.sin((share * Math.PI) / 2),
    drop: (DROP * Math.max(0, share - DROP_FROM)) / (1 - DROP_FROM),
  }
}

/** Still copies of a drawing that fill a tall card: rows from the drawing, and how strong. */
export function echoRows(step: number): { row: number; opacity: number }[] {
  const near = [-1, 1].map((row) => ({ row, opacity: 0.4 }))
  /* tall drawings already reach the edge of the card with one row */
  return step > 110 ? near : [...near, ...[-2, 2].map((row) => ({ row, opacity: 0.16 }))]
}
