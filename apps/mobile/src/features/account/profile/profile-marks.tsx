/**
 * Outlined logo blocks on the right of the hero. They pop in one by one, turn
 * and drift on their own, and lean toward the finger; near blocks move more.
 */
import { Canvas, Circle, RadialGradient, vec } from '@shopify/react-native-skia'
import { StyleSheet, View } from 'react-native'
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated'

import { useSectionView } from '../../../effects/in-view'
import { backOut, segment, sineInOut, yoyo } from '../../../effects/timeline'
import { useClock } from '../../../effects/use-clock'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import type { TouchLight } from './use-touch-light'

/* Size and corner radius in px, angle in degrees, place from the right and top. */
const MARKS = [
  { size: 150, radius: 27, angle: -12, right: '19%', top: -48, depth: 34 },
  { size: 100, radius: 18, angle: 18, right: '9%', top: 96, depth: 22 },
  { size: 70, radius: 13, angle: -30, right: '36%', top: 78, depth: 46 },
  { size: 85, radius: 15, angle: 8, right: '2%', top: -14, depth: 18 },
  { size: 55, radius: 10, angle: -20, right: '24%', top: 150, depth: 52 },
] as const
const GLOW = 320
const POP_S = 1.1

export function ProfileMarks({ light }: { light: TouchLight }) {
  const { palette } = useTheme()
  const { onScreen } = useSectionView()
  const clock = useClock(onScreen)
  const glow = useAnimatedStyle(() => ({
    transform: [{ translateX: light.glowX.value }, { translateY: light.glowY.value }],
  }))
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, styles.clip]}
    >
      <Animated.View style={[styles.glow, glow]}>
        <Canvas style={styles.canvas}>
          <Circle c={vec(GLOW / 2, GLOW / 2)} r={GLOW / 2}>
            <RadialGradient
              c={vec(GLOW / 2, GLOW / 2)}
              r={GLOW / 2}
              colors={[alpha(palette.primary, 0.26), alpha(palette.primary, 0)]}
            />
          </Circle>
        </Canvas>
      </Animated.View>
      <View style={[StyleSheet.absoluteFill, styles.phone]}>
        {MARKS.map((mark, index) => (
          <Mark key={mark.size} mark={mark} index={index} clock={clock} light={light} />
        ))}
      </View>
    </View>
  )
}

function Mark({
  mark,
  index,
  clock,
  light,
}: {
  mark: (typeof MARKS)[number]
  index: number
  clock: SharedValue<number>
  light: TouchLight
}) {
  const { palette } = useTheme()
  const { size, angle, depth } = mark
  const turn = index % 2 === 0 ? 1 : -1
  const style = useAnimatedStyle(() => {
    const t = clock.value
    /* the clock stays at 0 under reduced motion: the marks are simply there */
    const pop = t === 0 && light.still ? 1 : segment(t, 0.15 + index * 0.09, POP_S)
    const drift = sineInOut(yoyo(t, 3.6 + index * 0.6))
    return {
      opacity: Math.min(1, pop * 1.7),
      transform: [
        { translateX: light.leanX.value * depth + turn * 14 * drift },
        { translateY: light.leanY.value * depth - turn * 18 * drift },
        { rotate: `${angle + (turn * 360 * t) / (28 + index * 7)}deg` },
        { scale: 0.3 + 0.7 * backOut(pop, 1.7) },
      ],
    }
  })
  return (
    <Animated.View
      style={[
        styles.mark,
        {
          width: size,
          height: size,
          right: mark.right,
          top: mark.top,
          borderRadius: mark.radius,
          borderColor: alpha(palette.primary, 0.4),
          boxShadow: `0 0 18px -4px ${alpha(palette.primary, 0.45)}`,
        },
        style,
      ]}
    />
  )
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
  glow: {
    position: 'absolute',
    left: '75%',
    top: '50%',
    marginLeft: -GLOW / 2,
    marginTop: -GLOW / 2,
  },
  canvas: { width: GLOW, height: GLOW },
  /* smaller and fainter on a phone, so they stay behind the name */
  phone: { opacity: 0.75, transform: [{ scale: 0.55 }], transformOrigin: 'top right' },
  mark: { position: 'absolute', borderWidth: 2 },
})
