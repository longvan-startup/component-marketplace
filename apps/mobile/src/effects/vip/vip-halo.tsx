/** Violet glow that breathes behind a VIP card. */
import { BlurMask, Canvas, RoundedRect } from '@shopify/react-native-skia'
import { StyleSheet } from 'react-native'
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated'

import { VIOLET } from '../../theme/scale'
import { lerp, sineInOut, yoyo } from '../timeline'

const SPREAD = 6
const BLUR = 20
const PAD = SPREAD + BLUR * 2

export function VipHalo({
  clock,
  width,
  height,
  radius,
}: {
  clock: SharedValue<number>
  width: number
  height: number
  radius: number
}) {
  const style = useAnimatedStyle(() => {
    const p = sineInOut(yoyo(clock.value, 2.2))
    return { opacity: lerp(0.25, 0.6, p), transform: [{ scale: lerp(0.98, 1.02, p) }] }
  })
  return (
    <Animated.View pointerEvents="none" style={[styles.halo, style]}>
      <Canvas style={StyleSheet.absoluteFill}>
        <RoundedRect
          x={PAD - SPREAD}
          y={PAD - SPREAD}
          width={width + SPREAD * 2}
          height={height + SPREAD * 2}
          r={radius + SPREAD}
          color={VIOLET[500]}
        >
          <BlurMask blur={BLUR} style="normal" />
        </RoundedRect>
      </Canvas>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  halo: { position: 'absolute', top: -PAD, left: -PAD, right: -PAD, bottom: -PAD },
})
