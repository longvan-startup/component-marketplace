/** Active pill of a segmented dock: springs to the new option with a squash and a light sweep. */
import { LinearGradient } from 'expo-linear-gradient'
import { useEffect } from 'react'
import { type LayoutRectangle, StyleSheet } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

import { backOut, cubicOut, elasticOut, lerp, segment } from '../../effects/timeline'
import { alpha } from '../../theme/scale'

const RUN = 0.38

export function DockPill({
  target,
  color,
  sheen,
  radius = 12,
}: {
  target: LayoutRectangle
  color: string
  /** light that crosses the pill as it moves */
  sheen?: string
  radius?: number
}) {
  const reduced = useReducedMotion()
  const from = useSharedValue<LayoutRectangle>(target)
  const to = useSharedValue<LayoutRectangle>(target)
  const time = useSharedValue(RUN)
  const { x, y, width, height } = target

  useEffect(() => {
    const last = to.value
    from.value = last
    to.value = { x, y, width, height }
    const moved = Math.abs(last.x - x) > 4 || Math.abs(last.y - y) > 4
    if (!moved || reduced) {
      time.value = RUN
      return
    }
    time.value = 0
    time.value = withTiming(RUN, { duration: RUN * 1000, easing: Easing.linear })
  }, [x, y, width, height, from, to, time, reduced])

  const place = useAnimatedStyle(() => {
    const p = backOut(segment(time.value, 0, 0.28), 1.45)
    const squash = elasticOut(segment(time.value, 0, 0.3), 0.55)
    return {
      width: lerp(from.value.width, to.value.width, p),
      height: lerp(from.value.height, to.value.height, p),
      transform: [
        { translateX: lerp(from.value.x, to.value.x, p) },
        { translateY: lerp(from.value.y, to.value.y, p) },
        { scaleX: lerp(1.07, 1, squash) },
        { scaleY: lerp(0.9, 1, squash) },
      ],
    }
  })
  const sweep = useAnimatedStyle(() => {
    const p = cubicOut(segment(time.value, 0, RUN))
    return {
      opacity: lerp(0.75, 0, p),
      transform: [{ translateX: `${lerp(-135, 240, p)}%` }, { skewX: '-20deg' }],
    }
  })
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.pill, { backgroundColor: color, borderRadius: radius }, place]}
    >
      {sheen ? (
        <Animated.View style={[styles.sweep, sweep]}>
          <LinearGradient
            colors={[alpha(sheen, 0), alpha(sheen, 0.4), alpha(sheen, 0)]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      ) : null}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  pill: { position: 'absolute', left: 0, top: 0, overflow: 'hidden' },
  sweep: { position: 'absolute', left: 0, top: 0, bottom: 0, width: '50%' },
})
