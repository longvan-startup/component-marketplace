/** A rare, thin shooting star with a long fading tail and a small glowing head. */
import { Circle, Line, LinearGradient, RadialGradient, vec } from '@shopify/react-native-skia'
import { useMemo } from 'react'
import {
  type SharedValue,
  useAnimatedReaction,
  useDerivedValue,
  useSharedValue,
} from 'react-native-reanimated'

import { alpha } from '../../theme/scale'
import {
  advanceMeteor,
  MAX_METEORS,
  type Meteor,
  meteorAlpha,
  nextMeteorDelay,
  spawnMeteor,
} from './meteor-model'

const SLOTS = Array.from({ length: MAX_METEORS }, (_, index) => index)
const GLOW = 7

function Streak({
  index,
  meteors,
  color,
}: {
  index: number
  meteors: SharedValue<Meteor[]>
  color: string
}) {
  const colors = useMemo(() => [alpha(color, 0), alpha(color, 0.35), color], [color])
  const pose = useDerivedValue(() => {
    const meteor = meteors.value[index]
    if (!meteor) return { head: vec(-99, -99), tail: vec(-99, -98), alpha: 0 }
    const speed = Math.hypot(meteor.vx, meteor.vy)
    return {
      head: vec(meteor.x, meteor.y),
      tail: vec(
        meteor.x - (meteor.vx / speed) * meteor.tail,
        meteor.y - (meteor.vy / speed) * meteor.tail,
      ),
      alpha: meteorAlpha(meteor),
    }
  })
  const head = useDerivedValue(() => pose.value.head)
  const tail = useDerivedValue(() => pose.value.tail)
  const opacity = useDerivedValue(() => pose.value.alpha)
  return (
    <>
      <Line
        p1={tail}
        p2={head}
        strokeWidth={1.2}
        strokeCap="round"
        style="stroke"
        opacity={opacity}
      >
        <LinearGradient start={tail} end={head} colors={colors} positions={[0, 0.7, 1]} />
      </Line>
      <Circle c={head} r={GLOW} opacity={opacity}>
        <RadialGradient c={head} r={GLOW} colors={[color, alpha(color, 0)]} />
      </Circle>
    </>
  )
}

export function MeteorShower({
  width,
  height,
  clock,
  color,
}: {
  width: number
  height: number
  clock: SharedValue<number>
  color: string
}) {
  const meteors = useSharedValue<Meteor[]>([])
  const nextAt = useSharedValue(1.2)
  useAnimatedReaction(
    () => clock.value,
    (time, previous) => {
      const dt = previous === null ? 0 : time - previous
      const flying: Meteor[] = []
      for (const meteor of meteors.value) {
        const next = advanceMeteor(meteor, dt)
        if (next) flying.push(next)
      }
      if (time >= nextAt.value && flying.length < MAX_METEORS) {
        flying.push(spawnMeteor(width, height, Math.random))
        nextAt.value = time + nextMeteorDelay(Math.random)
      }
      if (flying.length > 0 || meteors.value.length > 0) meteors.value = flying
    },
  )
  return SLOTS.map((index) => <Streak key={index} index={index} meteors={meteors} color={color} />)
}
