/** After a new photo: a halo flares out and twelve sparks fly from the ring. */
import { useMemo } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated'

import { quadOut, quartOut, segment } from '../../../effects/timeline'
import { useClock } from '../../../effects/use-clock'
import { useTheme } from '../../../theme/theme-context'
import { RING_SIZE } from '../account-motion'

interface Spark {
  id: number
  x: number
  y: number
  seconds: number
}

function makeSparks(): Spark[] {
  return Array.from({ length: 12 }, (_, id) => {
    const angle = Math.random() * Math.PI * 2
    const reach = 48 + Math.random() * 30
    return {
      id,
      x: Math.cos(angle) * reach,
      y: Math.sin(angle) * reach,
      seconds: 0.7 + Math.random() * 0.4,
    }
  })
}

export function AvatarBurst() {
  const { palette } = useTheme()
  const clock = useClock(true)
  const sparks = useMemo(makeSparks, [])
  const halo = useAnimatedStyle(() => {
    const p = quadOut(segment(clock.value, 0, 0.9))
    return { opacity: 0.9 * (1 - p), transform: [{ scale: 1 + 0.7 * p }] }
  })
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View style={[styles.halo, { borderColor: palette.primaryLight }, halo]} />
      {sparks.map((spark) => (
        <SparkDot key={spark.id} spark={spark} clock={clock} />
      ))}
    </View>
  )
}

function SparkDot({ spark, clock }: { spark: Spark; clock: SharedValue<number> }) {
  const { palette } = useTheme()
  const style = useAnimatedStyle(() => {
    const p = quartOut(segment(clock.value, 0, spark.seconds))
    return {
      opacity: 1 - p,
      transform: [{ translateX: spark.x * p }, { translateY: spark.y * p }, { scale: 1 - p }],
    }
  })
  return (
    <Animated.View
      style={[
        styles.spark,
        { backgroundColor: palette.primaryLight, boxShadow: `0 0 8px ${palette.primary}` },
        style,
      ]}
    />
  )
}

const styles = StyleSheet.create({
  halo: {
    ...StyleSheet.absoluteFill,
    borderRadius: RING_SIZE / 2,
    borderWidth: 2,
  },
  spark: {
    position: 'absolute',
    left: RING_SIZE / 2 - 4,
    top: RING_SIZE / 2 - 4,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
})
