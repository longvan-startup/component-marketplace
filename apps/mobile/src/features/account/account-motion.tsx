/** The entrance of the account pages and the turning ring of light around a disc. */
import { Canvas, Circle, SweepGradient, vec } from '@shopify/react-native-skia'
import { type ReactNode, useEffect } from 'react'
import { StyleSheet } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'

import { useSectionView } from '../../effects/in-view'
import { quartOut, spin } from '../../effects/timeline'
import { useClock } from '../../effects/use-clock'
import { alpha, VIOLET } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'

const RISE_PX = 24
const RISE_MS = 800
const STAGGER_MS = 120
const TURN_S = 6

/** Rises out of a soft blur, `index` steps after the first part. */
export function Rise({ index, children }: { index: number; children: ReactNode }) {
  const reduced = useReducedMotion()
  const shown = useSharedValue(reduced ? 1 : 0)
  useEffect(() => {
    shown.value = withDelay(
      index * STAGGER_MS,
      withTiming(1, { duration: RISE_MS, easing: quartOut }),
    )
  }, [index, shown])
  const style = useAnimatedStyle(() => {
    const left = 1 - shown.value
    return {
      opacity: shown.value,
      filter: left > 0.01 ? [{ blur: 6 * left }] : [],
      transform: [{ translateY: RISE_PX * left }],
    }
  })
  return <Animated.View style={style}>{children}</Animated.View>
}

export const RING_SIZE = 76
const INSET = 3
const CENTER = vec(RING_SIZE / 2, RING_SIZE / 2)

/** Conic light behind a 64px disc; the card colour covers all but its rim. */
export function LightRing() {
  const { palette } = useTheme()
  const { onScreen } = useSectionView()
  const clock = useClock(onScreen)
  const transform = useDerivedValue(() => [
    { rotate: spin(clock.value, TURN_S) * Math.PI * 2 - Math.PI / 2 },
  ])
  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      <Circle c={CENTER} r={RING_SIZE / 2} opacity={0.8}>
        <SweepGradient
          c={CENTER}
          origin={CENTER}
          transform={transform}
          colors={[
            palette.primary,
            alpha(palette.primary, 0),
            VIOLET[300],
            alpha(VIOLET[300], 0),
            palette.primary,
          ]}
          positions={[0, 0.35, 0.525, 0.7, 1]}
        />
      </Circle>
      <Circle c={CENTER} r={RING_SIZE / 2 - INSET} color={palette.surface} />
    </Canvas>
  )
}
