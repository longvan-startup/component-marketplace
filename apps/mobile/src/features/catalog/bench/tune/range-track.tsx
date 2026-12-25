/** Recessed slider track: gradient bar with a travelling light and a breathing tip. */
import { LinearGradient } from 'expo-linear-gradient'
import { StyleSheet, View } from 'react-native'
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated'

import { lerp, quadInOut, repeatGap, sineInOut, yoyo } from '../../../../effects/timeline'
import { alpha, BLACK, VIOLET, WHITE } from '../../../../theme/scale'
import { useTheme } from '../../../../theme/theme-context'

const TICKS = [0, 25, 50, 75, 100]

export function RangeTrack({
  percent,
  ratio,
  width,
  pulse,
  clock,
  index,
}: {
  percent: number
  ratio: SharedValue<number>
  width: SharedValue<number>
  pulse: SharedValue<number>
  clock: SharedValue<number>
  index: number
}) {
  const { palette } = useTheme()
  const bar = useAnimatedStyle(() => ({ width: ratio.value * width.value }))
  const beam = useAnimatedStyle(() => {
    const p = quadInOut(repeatGap(Math.max(0, clock.value - index * 0.3), 1.85, 0.5))
    return { transform: [{ translateX: `${lerp(-135, 270, p)}%` }, { skewX: '-20deg' }] }
  })
  const glow = useAnimatedStyle(() => {
    const p = sineInOut(yoyo(clock.value, 1.2, index * 0.25))
    return { opacity: lerp(0.6, 1, p), transform: [{ scaleX: lerp(1, 1.35, p) }] }
  })
  const flash = useAnimatedStyle(() => ({ opacity: pulse.value }))
  return (
    <View
      style={[
        styles.track,
        { backgroundColor: palette.muted, borderColor: alpha(palette.border, 0.55) },
      ]}
    >
      <Animated.View style={[styles.bar, bar]}>
        <LinearGradient
          colors={[VIOLET[800], VIOLET[500], VIOLET[300]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
        <Animated.View style={[styles.beam, beam]}>
          <LinearGradient
            colors={[alpha(WHITE, 0), alpha(WHITE, 0.7), alpha(WHITE, 0)]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
        <Animated.View style={[StyleSheet.absoluteFill, styles.flash, flash]} />
        <Animated.View style={[styles.glow, glow]}>
          <LinearGradient
            colors={[alpha(VIOLET[200], 0), alpha(VIOLET[200], 0.75), alpha(WHITE, 0.95)]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      </Animated.View>
      {TICKS.map((tick) => (
        <View
          key={tick}
          style={[
            styles.tick,
            {
              left: `${tick}%`,
              backgroundColor:
                tick <= percent ? alpha(WHITE, 0.55) : alpha(palette.foreground, 0.15),
            },
          ]}
        />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  track: {
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    overflow: 'hidden',
    boxShadow: `inset 0 1px 2px ${alpha(BLACK, 0.12)}`,
  },
  bar: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 4, overflow: 'hidden' },
  beam: { position: 'absolute', left: 0, top: 0, bottom: 0, width: '60%' },
  flash: { backgroundColor: alpha(WHITE, 0.4) },
  glow: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    width: 20,
    transformOrigin: 'right center',
  },
  tick: {
    position: 'absolute',
    top: 2,
    width: 4,
    height: 4,
    marginLeft: -2,
    borderRadius: 1.5,
  },
})
