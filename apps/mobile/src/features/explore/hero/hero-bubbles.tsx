/** The drifting blurred violet blocks behind the hero text. */
import { BlurMask, Canvas, LinearGradient, RoundedRect, vec } from '@shopify/react-native-skia'
import { useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated'

import { lerp, sineInOut, yoyo } from '../../../effects/timeline'
import { mix, VIOLET, WHITE } from '../../../theme/scale'
import { type Bubble, driftAt, driftOffsets, makeBubbles, PATH_S } from './bubble-motion'

const BLUR = 16
const PAD = BLUR * 3

function BubbleBlock({
  bubble,
  width,
  height,
  clock,
}: {
  bubble: Bubble
  width: number
  height: number
  clock: SharedValue<number>
}) {
  const { size, color } = bubble
  const offsets = useMemo(() => driftOffsets(width, height, bubble), [width, height, bubble])
  const colors = useMemo(
    () => [mix(color, 90, WHITE, 22), color, mix(color, 72, VIOLET[800], 28)],
    [color],
  )

  const style = useAnimatedStyle(() => {
    const t = clock.value
    const swell = sineInOut(yoyo(t + bubble.pulseOffset, bubble.pulseDuration / 2))
    const tilt = sineInOut(yoyo(t, bubble.rotateDuration))
    const along = yoyo(t, PATH_S) * PATH_S
    return {
      transform: [
        { translateX: driftAt(offsets, along, 0) },
        { translateY: driftAt(offsets, along, 1) },
        { rotate: `${bubble.rotate + bubble.rotateDelta * tilt}deg` },
        { scale: lerp(1, bubble.pulseMax, swell) },
      ],
    }
  })

  return (
    <Animated.View
      style={[
        styles.bubble,
        {
          left: (bubble.left / 100) * width - PAD,
          top: (bubble.top / 100) * height - PAD,
          width: size + PAD * 2,
          height: size + PAD * 2,
        },
        style,
      ]}
    >
      <Canvas style={styles.canvas}>
        <RoundedRect x={PAD} y={PAD} width={size} height={size} r={Math.round(size * 0.22)}>
          <LinearGradient
            start={vec(PAD, PAD)}
            end={vec(PAD + size, PAD + size)}
            colors={colors}
            positions={[0, 0.56, 1]}
          />
          <BlurMask blur={BLUR} style="normal" />
        </RoundedRect>
      </Canvas>
    </Animated.View>
  )
}

export function HeroBubbles({
  width,
  height,
  clock,
  dark,
}: {
  width: number
  height: number
  clock: SharedValue<number>
  dark: boolean
}) {
  const [bubbles] = useState(() => makeBubbles())
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: dark ? 0.55 : 1 }]}>
      {bubbles.map((bubble) => (
        <BubbleBlock key={bubble.id} bubble={bubble} width={width} height={height} clock={clock} />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  bubble: { position: 'absolute', opacity: 0.55 },
  canvas: { flex: 1 },
})
