/** Three-bar equalizer: the bars bounce with the music, a slash means muted. */
import { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated'

import { backOut, lerp, sineInOut, yoyo } from '../../effects/timeline'
import { useClock } from '../../effects/use-clock'
import { useLocale } from '../../i18n/locale-context'
import { layoutCopy } from '../../i18n/shell/layout'
import { useAmbient } from '../../shell/audio/ambient-context'
import { alpha, mix } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { ScalePressable } from '../primitives'

/** 16px icon drawn in a 20 unit box. */
const UNIT = 0.8
const BARS = [
  { x: 4.6, y: 5.5, height: 11 },
  { x: 8.9, y: 2.8, height: 13.7 },
  { x: 13.2, y: 7, height: 9.5 },
] as const
const SLASH = 17.3

function pop(p: number): number {
  'worklet'
  return backOut(p, 2.4)
}

function Bar({
  index,
  color,
  clock,
  live,
}: {
  index: number
  color: string
  clock: SharedValue<number>
  live: SharedValue<number>
}) {
  const bar = BARS[index] ?? BARS[0]
  const style = useAnimatedStyle(() => {
    const bounce = lerp(1, 0.3, sineInOut(yoyo(clock.value, 0.58, index * 0.16)))
    return { transform: [{ scaleY: lerp(0.85, bounce, live.value) }] }
  })
  return (
    <Animated.View
      style={[
        styles.bar,
        {
          left: bar.x * UNIT,
          top: bar.y * UNIT,
          height: bar.height * UNIT,
          backgroundColor: color,
        },
        style,
      ]}
    />
  )
}

/** While music plays, the first tap only opens the volume; the next one turns it off. */
export function MusicButton({ open, onOpen }: { open: boolean; onOpen: () => void }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = layoutCopy[locale]
  const { enabled, playing, suspended, toggle } = useAmbient()
  const clock = useClock(playing)
  const live = useSharedValue(playing ? 1 : 0)
  const muted = !enabled || suspended
  const opensOnly = playing && !open
  const slash = useSharedValue(muted ? 1 : 0)
  const press = useSharedValue(1)

  useEffect(() => {
    live.value = withTiming(playing ? 1 : 0, { duration: 200 })
  }, [playing, live])
  useEffect(() => {
    slash.value = withTiming(muted ? 1 : 0, { duration: 200, easing: Easing.ease })
  }, [muted, slash])

  const icon = useAnimatedStyle(() => ({ transform: [{ scale: press.value }] }))
  const line = useAnimatedStyle(() => ({
    opacity: slash.value,
    transform: [{ rotate: '37.9deg' }, { scaleX: slash.value }],
  }))
  const color = playing ? palette.primary : palette.mutedForeground
  const fill = playing ? alpha(palette.primary, 0.14) : alpha(palette.muted, 0.6)
  return (
    <ScalePressable
      scaleTo={0.95}
      onPress={() => {
        press.value = withSequence(
          withTiming(0.82, { duration: 80 }),
          withTiming(1, { duration: 280, easing: pop }),
        )
        if (!opensOnly) toggle()
        onOpen()
      }}
      hitSlop={4}
      accessibilityRole="switch"
      accessibilityState={{ checked: playing, expanded: open }}
      accessibilityLabel={
        opensOnly
          ? m.musicVolume
          : suspended
            ? m.ambientPaused
            : enabled
              ? m.ambientOff
              : m.ambientOn
      }
      style={[styles.button, { backgroundColor: fill, borderColor: alpha(palette.border, 0.8) }]}
    >
      <Animated.View style={[styles.icon, icon]}>
        {BARS.map((bar, index) => (
          <Bar key={bar.x} index={index} color={color} clock={clock} live={live} />
        ))}
        <Animated.View style={[styles.slash, line]}>
          <View
            style={[
              styles.cut,
              { backgroundColor: mix(palette.muted, 60, palette.background, 40) },
            ]}
          />
          <View style={[styles.line, { backgroundColor: color }]} />
        </Animated.View>
      </Animated.View>
    </ScalePressable>
  )
}

const styles = StyleSheet.create({
  button: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { width: 16, height: 16 },
  bar: {
    position: 'absolute',
    width: 2.2 * UNIT,
    borderRadius: 1.1 * UNIT,
    transformOrigin: '50% 100%',
  },
  slash: {
    position: 'absolute',
    left: 3.2 * UNIT,
    top: 6.2 * UNIT - 1.3,
    width: SLASH * UNIT,
    height: 2.6,
    justifyContent: 'center',
    transformOrigin: '0% 50%',
  },
  cut: { ...StyleSheet.absoluteFill },
  line: { height: 1.4, borderRadius: 0.7 },
})
