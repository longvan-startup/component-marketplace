/**
 * Shared parts of the card posters. The motion values are the web CatalogStage
 * loops (`data-gal-spin`, `-shimmer`, `-fade`, `data-poster-bar`).
 */
import { LinearGradient } from 'expo-linear-gradient'
import { createContext, type ReactNode, useContext } from 'react'
import {
  type DimensionValue,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated'

import { lerp, quadInOut, repeatGap, sineInOut, spin, yoyo } from '../../../effects/timeline'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'

const PosterClock = createContext<SharedValue<number> | null>(null)

/** Feeds the loops. Without it a poster stands still. */
export const PosterClockProvider = PosterClock.Provider

export function usePosterClock(): SharedValue<number> {
  const still = useSharedValue(0)
  return useContext(PosterClock) ?? still
}

/** Upper-weighted frame that leaves room for the card caption. */
export function Frame({
  color,
  pad = 24,
  children,
}: {
  color: string
  pad?: number
  children: ReactNode
}) {
  return (
    <View style={[styles.frame, { backgroundColor: color, paddingHorizontal: pad }]}>
      {children}
    </View>
  )
}

export function Fill({ color, children }: { color: string; children: ReactNode }) {
  return <View style={[styles.fill, { backgroundColor: color }]}>{children}</View>
}

/** Monospace label. */
export function StyledText({
  children,
  size,
  color,
  style,
}: {
  children: ReactNode
  size: number
  color: string
  style?: StyleProp<TextStyle>
}) {
  return (
    <Text style={[{ fontFamily: MONO, fontSize: size, lineHeight: size * 1.5, color }, style]}>
      {children}
    </Text>
  )
}

/** A light band crossing its parent. `colors` run transparent, light, transparent. */
export function Shimmer({
  colors,
  width = '33.33%',
}: {
  colors: readonly [string, string, string]
  width?: DimensionValue
}) {
  const clock = usePosterClock()
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: `${lerp(-130, 320, quadInOut(repeatGap(clock.value, 1.8, 1.2)))}%` },
      { skewX: '-18deg' },
    ],
  }))
  return (
    <Animated.View pointerEvents="none" style={[styles.band, { width }, style]}>
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  )
}

export function Spin({ style, children }: { style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const clock = usePosterClock()
  const turn = useAnimatedStyle(() => ({
    transform: [{ rotate: `${spin(clock.value, 9) * 360}deg` }],
  }))
  return <Animated.View style={[style, turn]}>{children}</Animated.View>
}

/** Breathes 2px and a little opacity, staggered by `index`. */
export function Fade({
  index,
  rotate = 0,
  style,
  children,
}: {
  index: number
  rotate?: number
  style?: StyleProp<ViewStyle>
  children?: ReactNode
}) {
  const clock = usePosterClock()
  const motion = useAnimatedStyle(() => {
    const p = sineInOut(yoyo(clock.value, 1.1, index * 0.14))
    return {
      opacity: lerp(0.82, 1, p),
      transform: [{ translateY: lerp(2, 0, p) }, { rotate: `${rotate}deg` }],
    }
  })
  return <Animated.View style={[style, motion]}>{children}</Animated.View>
}

/** Bar that dips to 84% from its foot, staggered by `index`. */
export function PulseBar({
  index,
  style,
  children,
}: {
  index: number
  style?: StyleProp<ViewStyle>
  children?: ReactNode
}) {
  const clock = usePosterClock()
  const motion = useAnimatedStyle(() => ({
    transformOrigin: '50% 100%',
    transform: [{ scaleY: lerp(1, 0.84, sineInOut(yoyo(clock.value, 1.15, index * 0.11))) }],
  }))
  return <Animated.View style={[style, motion]}>{children}</Animated.View>
}

const styles = StyleSheet.create({
  frame: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 40,
    paddingBottom: 80,
  },
  fill: { flex: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  band: { position: 'absolute', top: 0, bottom: 0, left: 0 },
})
