/** Animation category: five blocks on an arc that jump one after the other. */
import { StyleSheet, View } from 'react-native'
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated'

import { buildTrack, sample } from '../../../effects/tracks'
import { alpha, VIOLET } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'

const FRAMES = [
  { id: 'f1', drop: 24, turn: '-24deg', fill: 0.2 },
  { id: 'f2', drop: -8, turn: '-12deg', fill: 0.32 },
  { id: 'f3', drop: -24, turn: '0deg', fill: 0.5 },
  { id: 'f4', drop: -8, turn: '12deg', fill: 0.75 },
  { id: 'f5', drop: 24, turn: '24deg', fill: 1 },
] as const
const STAGGER = 0.11
/* 1.1s of motion, then a 0.45s rest */
const PERIOD = 1.55

/* 0 at rest, 1 at the top of the jump */
const JUMPS = FRAMES.map((_, index) =>
  buildTrack(0, [
    { at: index * STAGGER, duration: 0.32, to: 1, ease: 'cubicOut' },
    { at: 0.24 + index * STAGGER, duration: 0.42, to: 0, ease: 'back', overshoot: 1.8 },
  ]),
)

function Block({
  index,
  fill,
  clock,
}: {
  index: number
  fill: number
  clock: SharedValue<number>
}) {
  const { palette } = useTheme()
  const track = JUMPS[index]
  const jump = useAnimatedStyle(() => {
    const up = track ? sample(track, clock.value % PERIOD) : 0
    return {
      transform: [{ translateY: -11 * up }, { scale: 1 + 0.18 * up }],
      filter: [{ brightness: 1 + 0.25 * up }],
    }
  })
  return (
    <Animated.View
      style={[styles.block, { backgroundColor: alpha(palette.primary, fill) }, jump]}
    />
  )
}

export function MotionArt({ clock, zoom }: { clock: SharedValue<number>; zoom: number }) {
  return (
    <View style={[styles.row, { transform: [{ scale: zoom }] }]}>
      {FRAMES.map((frame, index) => (
        <View
          key={frame.id}
          style={{ transform: [{ translateY: frame.drop }, { rotate: frame.turn }] }}
        >
          <Block index={index} fill={frame.fill} clock={clock} />
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  block: {
    width: 36,
    height: 36,
    borderRadius: 12,
    boxShadow: `0px 6px 18px ${alpha(VIOLET[500], 0.22)}`,
  },
})
