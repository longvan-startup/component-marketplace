/** React component category: a small card whose switch and button are used in a loop. */
import { LinearGradient } from 'expo-linear-gradient'
import { StyleSheet, View } from 'react-native'
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated'

import { buildTrack, sample } from '../../../effects/tracks'
import { alpha, WHITE } from '../../../theme/scale'
import { SHADOW } from '../../../theme/shadows'
import { useTheme } from '../../../theme/theme-context'

/* 2.97s of motion, then a 0.6s rest */
const PERIOD = 3.57
/* 176 card, less its border and padding, less the gap, over two buttons */
const BUTTON = 71
const SHEEN = BUTTON / 2

const KNOB = buildTrack(0, [
  { at: 0.35, duration: 0.38, to: -16, ease: 'back', overshoot: 1.7 },
  { at: 1.45, duration: 0.38, to: 0, ease: 'back', overshoot: 1.8 },
])
const TRACK = buildTrack(1, [
  { at: 0.35, duration: 0.3, to: 0.45 },
  { at: 1.45, duration: 0.3, to: 1 },
])
const LINES = [0, 0.06].map((late) =>
  buildTrack(1, [
    { at: 0.4 + late, duration: 0.35, to: 0.78 },
    { at: 1.5 + late, duration: 0.35, to: 1 },
  ]),
)
const AVATAR = buildTrack(1, [
  { at: 1.5, duration: 0.25, to: 1.12 },
  { at: 1.75, duration: 0.25, to: 1, ease: 'in' },
])
const PRESS = buildTrack(1, [
  { at: 2.15, duration: 0.14, to: 0.93, ease: 'cubicIn' },
  { at: 2.29, duration: 0.28, to: 1, ease: 'back', overshoot: 2 },
])
const SWEEP = buildTrack(-1.4 * SHEEN, [
  { at: 2.22, duration: 0.75, to: 2.8 * SHEEN, ease: 'inOut' },
])

type Clock = SharedValue<number>

function Line({ index, width, color, clock }: LineProps) {
  const track = LINES[index]
  const shrink = useAnimatedStyle(() => ({
    transform: [{ scaleX: track ? sample(track, clock.value % PERIOD) : 1 }],
  }))
  return <Animated.View style={[styles.line, { width, backgroundColor: color }, shrink]} />
}
interface LineProps {
  index: number
  width: '75%' | '50%'
  color: string
  clock: Clock
}

export function ComponentArt({ clock, zoom }: { clock: Clock; zoom: number }) {
  const { palette } = useTheme()
  const avatar = useAnimatedStyle(() => ({
    transform: [{ scale: sample(AVATAR, clock.value % PERIOD) }],
  }))
  const track = useAnimatedStyle(() => ({ opacity: sample(TRACK, clock.value % PERIOD) }))
  const knob = useAnimatedStyle(() => ({
    transform: [{ translateX: sample(KNOB, clock.value % PERIOD) }],
  }))
  const press = useAnimatedStyle(() => ({
    transform: [{ scale: sample(PRESS, clock.value % PERIOD) }],
  }))
  const sweep = useAnimatedStyle(() => ({
    transform: [{ translateX: sample(SWEEP, clock.value % PERIOD) }, { skewX: '-20deg' }],
  }))

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.surface, borderColor: palette.border },
        { transform: [{ scale: zoom }] },
      ]}
    >
      <View style={styles.row}>
        <Animated.View
          style={[styles.avatar, { backgroundColor: alpha(palette.primary, 0.3) }, avatar]}
        />
        <View style={styles.lines}>
          <Line index={0} width="75%" color={alpha(palette.foreground, 0.7)} clock={clock} />
          <Line index={1} width="50%" color={alpha(palette.mutedForeground, 0.4)} clock={clock} />
        </View>
        <Animated.View style={[styles.track, { backgroundColor: palette.primary }, track]}>
          <Animated.View
            style={[styles.knob, { backgroundColor: palette.primaryForeground }, knob]}
          />
        </Animated.View>
      </View>
      <View style={styles.row}>
        <Animated.View style={[styles.button, { backgroundColor: palette.primary }, press]}>
          <View style={[styles.ink, { backgroundColor: palette.primaryForeground }]} />
          <Animated.View style={[styles.sheen, sweep]}>
            <LinearGradient
              colors={[alpha(WHITE, 0), alpha(WHITE, 0.6), alpha(WHITE, 0)]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        </Animated.View>
        <View
          style={[
            styles.button,
            styles.ghost,
            { backgroundColor: palette.muted, borderColor: palette.border },
          ]}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    width: 176,
    gap: 12,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    boxShadow: SHADOW.md,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatar: { width: 32, height: 32, borderRadius: 16 },
  lines: { flex: 1, gap: 6 },
  line: { height: 8, borderRadius: 4, transformOrigin: 'left center' },
  track: {
    width: 36,
    height: 20,
    padding: 2,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  knob: { width: 16, height: 16, borderRadius: 8 },
  button: {
    flex: 1,
    height: 28,
    borderRadius: 14,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghost: { borderWidth: 1 },
  ink: { width: 32, height: 6, borderRadius: 3 },
  sheen: { position: 'absolute', top: 0, bottom: 0, left: 0, width: SHEEN },
})
