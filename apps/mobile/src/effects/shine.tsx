/** The light band that sweeps across a button or card, then waits. */
import { LinearGradient } from 'expo-linear-gradient'
import { StyleSheet } from 'react-native'
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated'

import { alpha, WHITE } from '../theme/scale'
import { cubicInOut, lerp, repeatGap } from './timeline'

const START_PCT = 1.75
const END_PCT = 4.2

export function Shine({
  clock,
  parentWidth,
  widthRatio,
  skewDeg,
  duration,
  gap,
  strength,
}: {
  clock: SharedValue<number>
  parentWidth: number
  widthRatio: number
  skewDeg: number
  duration: number
  gap: number
  strength: number
}) {
  const width = parentWidth * widthRatio
  const style = useAnimatedStyle(() => {
    const p = cubicInOut(repeatGap(clock.value, duration, gap))
    return {
      transform: [
        { translateX: lerp(-START_PCT * width, END_PCT * width, p) },
        { skewX: `${skewDeg}deg` },
      ],
    }
  })
  return (
    <Animated.View pointerEvents="none" style={[styles.band, { width }, style]}>
      <LinearGradient
        colors={[alpha(WHITE, 0), alpha(WHITE, strength), alpha(WHITE, 0)]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  band: { position: 'absolute', top: 0, bottom: 0, left: 0 },
})
