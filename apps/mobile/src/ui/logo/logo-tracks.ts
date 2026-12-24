/**
 * Choreography of the logo: the three blocks leap one after another onto the
 * word, press its letters like piano keys, flip home, and a colour wave runs
 * through the word. Same timings as the web.
 */
import { buildTrack, type Track, type Tween } from '../../effects/tracks'

const CROUCH_S = 0.18
const HOP_S = 0.34
const HOME_S = 0.5
const CONTACT_S = 0.06
const FOLLOW_S = 0.26
/** Letters the blocks land on: "L", "v", "U". */
const STOPS = [0, 2, 5]

export const LOGO_CYCLE_S = 6
export const LOGO_START_S = 1

export interface Box {
  x: number
  y: number
  width: number
  height: number
}
export interface BlockTracks {
  x: Track
  y: Track
  scaleX: Track
  scaleY: Track
  roll: Track
}
export interface LetterTracks {
  y: Track
  scaleX: Track
  scaleY: Track
  tint: Track
  /** which block colour the tint uses */
  color: Track
}
type Point = { x: number; y: number }
type Tweens<K extends string> = Record<K, Tween[]>

const HOME: Point = { x: 0, y: 0 }

function build<K extends string>(tweens: Tweens<K>, initial: Partial<Record<K, number>>) {
  const entries = Object.entries(tweens) as [K, Tween[]][]
  return Object.fromEntries(
    entries.map(([key, list]) => [key, buildTrack(initial[key] ?? 0, list)]),
  ) as Record<K, Track>
}

/** Offset from a block's resting place to the top of a letter. */
function onLetter(block: Box, letter: Box, char: string, font: number): Point {
  const tall = /[A-Zbdfhklt]/.test(char)
  const capTop = (letter.height - font * 0.73) / 2
  const surface = letter.y + capTop + (tall ? 0 : font * 0.19)
  return {
    x: letter.x + letter.width / 2 - (block.x + block.width / 2),
    y: surface - (block.y + block.height),
  }
}

function hop(
  tweens: Tweens<keyof BlockTracks>,
  leap: { at: number; duration: number; from: Point; to: Point; arc: number; roll: number },
) {
  const { at, duration, from, to, arc, roll } = leap
  const third = duration * 0.3
  tweens.x.push({ at, duration, to: to.x, ease: 'none' })
  tweens.y.push(
    { at, duration: duration / 2, to: Math.min(from.y, to.y) - arc },
    { at: at + duration / 2, duration: duration / 2, to: to.y, ease: 'in' },
  )
  const squash = (axis: 'scaleX' | 'scaleY', off: number, air: number, hit: number) =>
    tweens[axis].push(
      { at, duration: third, to: off },
      { at: at + duration * 0.35, duration: third, to: 1 },
      { at: at + duration * 0.7, duration: third, to: air },
      { at: at + duration, duration: CONTACT_S, to: hit },
    )
  squash('scaleX', 0.86, 0.9, 1.3)
  squash('scaleY', 1.18, 1.12, 0.68)
  tweens.roll.push({ at, duration, to: roll, ease: 'sineInOut' })
}

/** `blocks` run from the bottom left to the top right one. */
export function buildLogoTracks(
  name: string,
  blocks: readonly Box[],
  letters: readonly Box[],
  font: number,
): { blocks: BlockTracks[]; letters: LetterTracks[] } {
  const letterTweens = letters.map(
    (): Tweens<keyof LetterTracks> => ({ y: [], scaleX: [], scaleY: [], tint: [], color: [] }),
  )
  const blockTweens = blocks.map(
    (): Tweens<keyof BlockTracks> => ({ x: [], y: [], scaleX: [], scaleY: [], roll: [] }),
  )
  const press = (index: number, at: number, color: number) => {
    const letter = letterTweens[index]
    if (!letter) return
    const back = { at: at + 0.07, duration: 0.6, ease: 'elastic', elastic: [1.1, 0.4] } as const
    letter.color.push({ at, duration: 0, to: color })
    letter.tint.push({ at, duration: 0.07, to: 1 })
    letter.y.push({ at, duration: 0.07, to: font * 0.18 }, { ...back, to: 0 })
    letter.scaleX.push({ at, duration: 0.07, to: 1.16 }, { ...back, to: 1 })
    letter.scaleY.push({ at, duration: 0.07, to: 0.74 }, { ...back, to: 1 })
    for (const neighbour of [letterTweens[index - 1], letterTweens[index + 1]]) {
      neighbour?.y.push(
        { at: at + 0.05, duration: 0.09, to: font * 0.08, ease: 'sineOut' },
        { at: at + 0.14, duration: 0.5, to: 0, ease: 'elastic', elastic: [1, 0.4] },
      )
    }
  }

  const arc = font * 0.4
  const lastPress = new Map<number, number>()
  let landed = 0
  for (let place = 0; place < blocks.length; place += 1) {
    const index = blocks.length - 1 - place
    const block = blocks[index]
    const tweens = blockTweens[index]
    if (!block || !tweens) continue
    const start = place * FOLLOW_S
    tweens.scaleX.push({ at: start, duration: CROUCH_S, to: 1.22, ease: 'in' })
    tweens.scaleY.push({ at: start, duration: CROUCH_S, to: 0.72, ease: 'in' })
    let at = start + CROUCH_S
    let from = HOME
    STOPS.forEach((stop, step) => {
      const letter = letters[stop]
      if (!letter) return
      const to = onLetter(block, letter, name[stop] ?? '', font)
      hop(tweens, { at, duration: HOP_S, from, to, arc, roll: (step + 1) * 90 })
      press(stop, at + HOP_S, index)
      lastPress.set(stop, at + HOP_S)
      from = to
      at += HOP_S + CONTACT_S
    })
    hop(tweens, { at, duration: HOME_S, from, to: HOME, arc: arc * 1.1, roll: 0 })
    landed = at + HOME_S + CONTACT_S
    const wobble = {
      at: landed,
      duration: 0.7,
      to: 1,
      ease: 'elastic',
      elastic: [1.2, 0.35],
    } as const
    tweens.scaleX.push(wobble)
    tweens.scaleY.push(wobble)
  }
  for (const [index, at] of lastPress) {
    letterTweens[index]?.tint.push({ at: at + 0.15, duration: 0.45, to: 0 })
  }
  letterTweens.forEach((letter, index) => {
    const at = landed + 0.1 + index * 0.05
    letter.color.push({ at, duration: 0, to: 1 })
    letter.y.push(
      { at, duration: 0.16, to: -font * 0.16, ease: 'sineOut' },
      { at: at + 0.16, duration: 0.4, to: 0, ease: 'sineInOut' },
    )
    letter.tint.push(
      { at, duration: 0.16, to: 1, ease: 'sineOut' },
      { at: at + 0.16, duration: 0.4, to: 0, ease: 'sineInOut' },
    )
  })
  return {
    blocks: blockTweens.map((tweens) => build(tweens, { scaleX: 1, scaleY: 1 })),
    letters: letterTweens.map((tweens) => build(tweens, { scaleX: 1, scaleY: 1, color: 1 })),
  }
}
