/** Large drawings of the three category cards. */
import {
  Circle,
  Group,
  LinearGradient,
  Rect,
  RoundedRect,
  rect,
  rrect,
  vec,
} from '@shopify/react-native-skia'
import { useDerivedValue } from 'react-native-reanimated'

import { sineInOut, yoyo } from '../../../../effects/timeline'
import { buildTrack, sample } from '../../../../effects/tracks'
import { VIOLET, WHITE } from '../../../../theme/scale'
import { Bar, INK, LILAC, radians, Scene, type SceneProps, Shadow, SOFT } from './scene'

const CUBES = [
  { x: 22, y: 330, size: 46, turn: -34, opacity: 0.16 },
  { x: 62, y: 248, size: 62, turn: -22, opacity: 0.28 },
  { x: 118, y: 156, size: 80, turn: -10, opacity: 0.45 },
  { x: 196, y: 34, size: 132, turn: 8, opacity: 1 },
].map((cube, index) => ({
  ...cube,
  /* a jump runs up the row, from the smallest block to the largest */
  jump: buildTrack(0, [
    { at: index * 0.12, duration: 0.36, to: 1, ease: 'cubicOut' },
    { at: 0.3 + index * 0.12, duration: 0.6, to: 0, ease: 'back', overshoot: 2.2 },
  ]),
  rise: 12 + index * 6,
}))
const TRAIL_CYCLE = 1.26 + 0.7

function Cube({ clock, cube }: SceneProps & { cube: (typeof CUBES)[number] }) {
  const { x, y, size, turn, opacity, jump, rise } = cube
  const transform = useDerivedValue(() => {
    const up = sample(jump, clock.value % TRAIL_CYCLE)
    return [{ translateY: -rise * up }, { rotate: radians(-8 * up) }]
  })
  return (
    <Group
      transform={[
        { translateX: x + size / 2 },
        { translateY: y + size / 2 },
        { rotate: radians(turn) },
      ]}
    >
      <Group transform={transform} opacity={opacity}>
        {opacity === 1 ? (
          <Shadow x={-size / 2} y={-size / 2} width={size} height={size} r={size * 0.28} />
        ) : null}
        <RoundedRect
          x={-size / 2}
          y={-size / 2}
          width={size}
          height={size}
          r={size * 0.28}
          color={WHITE}
        />
      </Group>
    </Group>
  )
}

export function TrailScene({ clock }: SceneProps) {
  return (
    <Scene height={400}>
      {CUBES.map((cube) => (
        <Cube key={cube.x} clock={clock} cube={cube} />
      ))}
    </Scene>
  )
}

const PANEL_CYCLE = 2.84 + 0.8
/* 0 while the switch is on, 1 while it is off */
const SWITCH = buildTrack(0, [
  { at: 0.5, duration: 0.42, to: 1, ease: 'back', overshoot: 1.6 },
  { at: 1.7, duration: 0.42, to: 0, ease: 'back', overshoot: 1.6 },
])
const PRESS = buildTrack(1, [
  { at: 2.3, duration: 0.14, to: 0.94, ease: 'cubicIn' },
  { at: 2.44, duration: 0.4, to: 1, ease: 'back', overshoot: 2.4 },
])

export function PanelScene({ clock }: SceneProps) {
  const sway = useDerivedValue(() => [
    { rotate: radians(-5 + 2.5 * sineInOut(yoyo(clock.value, 3.2))) },
  ])
  const off = useDerivedValue(() => sample(SWITCH, clock.value % PANEL_CYCLE))
  const knob = useDerivedValue(() => 162 - 60 * off.value)
  const track = useDerivedValue(() => 1 - 0.65 * Math.min(1, Math.max(0, off.value)))
  const press = useDerivedValue(() => [{ scale: sample(PRESS, clock.value % PANEL_CYCLE) }])
  return (
    <Scene height={400}>
      <Group origin={vec(239, 178)} transform={[{ rotate: radians(7) }]}>
        <RoundedRect x={74} y={6} width={330} height={344} r={30} color={VIOLET[500]} />
      </Group>
      <Group origin={vec(203, 218)} transform={sway}>
        <Shadow x={38} y={46} width={330} height={344} r={30} />
        <RoundedRect x={38} y={46} width={330} height={344} r={30} color={WHITE} />
        <Circle cx={98} cy={110} r={32} color={LILAC} />
        <Bar x={148} y={90} width={122} color={INK} />
        <Bar x={148} y={116} width={78} color={INK} opacity={0.2} />
        <RoundedRect x={66} y={172} width={132} height={72} r={36} color={INK} opacity={0.2} />
        <RoundedRect
          x={66}
          y={172}
          width={132}
          height={72}
          r={36}
          color={VIOLET[600]}
          opacity={track}
        />
        <Circle cx={knob} cy={208} r={28} color={WHITE} />
        <Group origin={vec(192, 313)} transform={press}>
          <RoundedRect x={66} y={278} width={252} height={70} r={35} color={INK} />
          <Bar x={152} y={306} width={80} color={WHITE} />
        </Group>
      </Group>
    </Scene>
  )
}

const TOP = 10
const LENGTH = 380
const HANDLE = 58
/* the handle stays on the track */
const RUN = LENGTH - HANDLE
const STEP = 1.35
const FADERS = [
  { x: 28, stops: [0.62, 0.3, 0.8] as const },
  { x: 109, stops: [0.24, 0.66, 0.42] as const },
  { x: 190, stops: [0.84, 0.5, 0.68] as const },
  { x: 271, stops: [0.46, 0.9, 0.2] as const },
].map(({ x, stops: [rest, second, third] }, index) => ({
  x,
  delay: index * 0.22,
  color: index === 2 ? WHITE : LILAC,
  slide: buildTrack(
    rest,
    [second, third, rest].map((to, stop) => ({
      at: 0.25 + stop * STEP,
      duration: 1.1,
      to,
      ease: 'cubicInOut' as const,
    })),
  ),
}))

function Fader({ clock, fader }: SceneProps & { fader: (typeof FADERS)[number] }) {
  const { x, delay, color, slide } = fader
  const top = useDerivedValue(
    () => TOP + RUN * (1 - sample(slide, Math.max(0, clock.value - delay) % (STEP * 3))),
  )
  const fill = useDerivedValue(() => [{ translateY: top.value + HANDLE / 2 }])
  return (
    <>
      <RoundedRect
        x={x + 22}
        y={TOP}
        width={14}
        height={LENGTH}
        r={7}
        color={WHITE}
        opacity={0.12}
      />
      {/* the fill hangs under the handle and the clip hides the rest of it */}
      <Group clip={rrect(rect(x + 22, TOP, 14, LENGTH), 7, 7)}>
        <Group transform={fill}>
          <Rect x={x + 22} y={0} width={14} height={LENGTH}>
            <LinearGradient start={vec(0, 0)} end={vec(0, LENGTH)} colors={[SOFT, VIOLET[800]]} />
          </Rect>
        </Group>
      </Group>
      <RoundedRect x={x} y={top} width={HANDLE} height={HANDLE} r={17} color={color} />
    </>
  )
}

export function FaderScene({ clock }: SceneProps) {
  return (
    <Scene height={400}>
      {FADERS.map((fader) => (
        <Fader key={fader.x} clock={clock} fader={fader} />
      ))}
    </Scene>
  )
}
