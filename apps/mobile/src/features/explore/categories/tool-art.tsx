/** Tool category: three sliders that keep finding new values. */
import { LinearGradient } from 'expo-linear-gradient'
import { StyleSheet, View } from 'react-native'
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated'

import { buildTrack, sample, type Tween } from '../../../effects/tracks'
import { alpha, VIOLET, WHITE } from '../../../theme/scale'
import { SHADOW } from '../../../theme/shadows'
import { useTheme } from '../../../theme/theme-context'

const SLIDERS = [
  { id: 's1', init: 0.34, stops: [0.78, 0.24, 0.34] },
  { id: 's2', init: 0.76, stops: [0.28, 0.86, 0.76] },
  { id: 's3', init: 0.5, stops: [0.84, 0.3, 0.5] },
] as const
/* 176 card, less its border and side padding */
const WIDTH = 134
const HANDLE = 16
const STAGGER = 0.28
/* each stop slides for 1.05s; the handle pops from 0.14s before the end */
const SLIDE = 1.05
const POP = 0.14
const STEP = SLIDE + POP
const PERIOD = STEP * 3

const VALUES = SLIDERS.map((slider) =>
  buildTrack(
    slider.init,
    slider.stops.map((to, k) => ({ at: k * STEP, duration: SLIDE, to, ease: 'cubicInOut' })),
  ),
)
const POPS = buildTrack(
  1,
  [0, 1, 2].flatMap((k): Tween[] => [
    { at: k * STEP + SLIDE - POP, duration: POP, to: 1.22, ease: 'cubicOut' },
    { at: k * STEP + SLIDE, duration: POP, to: 1, ease: 'cubicIn' },
  ]),
)

function Slider({ index, clock }: { index: number; clock: SharedValue<number> }) {
  const { palette } = useTheme()
  const values = VALUES[index]
  const fill = useAnimatedStyle(() => {
    const t = Math.max(0, clock.value - index * STAGGER) % PERIOD
    return { transform: [{ scaleX: values ? sample(values, t) : 1 }] }
  })
  const handle = useAnimatedStyle(() => {
    const t = Math.max(0, clock.value - index * STAGGER) % PERIOD
    return {
      transform: [
        { translateX: (values ? sample(values, t) : 1) * WIDTH },
        { scale: sample(POPS, t) },
      ],
    }
  })

  return (
    <View style={[styles.track, { backgroundColor: palette.mutedHover }]}>
      <Animated.View style={[styles.fill, fill]}>
        <LinearGradient
          colors={[VIOLET[700], palette.primary, VIOLET[300]]}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      <Animated.View style={[styles.handle, handle]}>
        <LinearGradient
          colors={[palette.primaryLight, palette.primary, palette.primaryDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.face}
        />
      </Animated.View>
    </View>
  )
}

export function ToolArt({ clock, zoom }: { clock: SharedValue<number>; zoom: number }) {
  const { palette } = useTheme()
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.surface, borderColor: palette.border },
        { transform: [{ scale: zoom }] },
      ]}
    >
      {SLIDERS.map((slider, index) => (
        <Slider key={slider.id} index={index} clock={clock} />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    width: 176,
    gap: 20,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    boxShadow: SHADOW.md,
  },
  track: { height: 6, borderRadius: 3 },
  fill: {
    ...StyleSheet.absoluteFill,
    borderRadius: 3,
    overflow: 'hidden',
    transformOrigin: 'left center',
  },
  handle: {
    position: 'absolute',
    left: -HANDLE / 2,
    top: 3 - HANDLE / 2,
    width: HANDLE,
    height: HANDLE,
    borderRadius: 4,
    boxShadow: SHADOW.sm,
  },
  face: {
    flex: 1,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: alpha(WHITE, 0.45),
  },
})
