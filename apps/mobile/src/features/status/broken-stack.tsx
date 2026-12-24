/** Three toppled blocks in the logo colours; `steady` stands them up again. */
import { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'

import { bounceOut } from '../../effects/timeline'
import { SHADOW } from '../../theme/shadows'
import { useTheme } from '../../theme/theme-context'
import { Text } from '../../ui/typography/text'

const SETTLE = { duration: 500, easing: Easing.bezier(0.34, 1.56, 0.64, 1) }

function Block({
  order,
  steady,
  width,
  color,
  ink,
  fallen,
  mark = '',
}: {
  /** 0 is the bottom block, the first to land */
  order: number
  steady: boolean
  width: number
  color: string
  ink: string
  fallen: { x: number; y: number; turn: number }
  mark?: string
}) {
  const reduced = useReducedMotion()
  const landed = useSharedValue(reduced ? 1 : 0)
  const askew = useSharedValue(1)
  useEffect(() => {
    if (reduced) return
    landed.value = withDelay(order * 180, withTiming(1, { duration: 900, easing: bounceOut }))
  }, [landed, order, reduced])
  useEffect(() => {
    askew.value = withTiming(steady ? 0 : 1, reduced ? { duration: 0 } : SETTLE)
  }, [askew, steady, reduced])
  const style = useAnimatedStyle(() => ({
    opacity: landed.value,
    transform: [
      { translateY: -160 * (1 - landed.value) },
      { translateX: fallen.x * askew.value },
      { translateY: fallen.y * askew.value },
      { rotate: `${fallen.turn * askew.value}deg` },
    ],
  }))
  return (
    <Animated.View style={[styles.block, { width, backgroundColor: color }, style]}>
      <Text style={[styles.mark, { color: ink }]}>{mark}</Text>
    </Animated.View>
  )
}

export function BrokenStack({ steady }: { steady: boolean }) {
  const { palette } = useTheme()
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.stack}
    >
      <Block
        order={2}
        steady={steady}
        width={112}
        color={palette.primaryLight}
        ink={palette.stage}
        fallen={{ x: 64, y: 12, turn: 24 }}
        mark="!"
      />
      <Block
        order={1}
        steady={steady}
        width={160}
        color={palette.primary}
        ink={palette.primaryForeground}
        fallen={{ x: -24, y: 0, turn: -8 }}
      />
      <Block
        order={0}
        steady={steady}
        width={208}
        color={palette.primaryDark}
        ink={palette.primaryForeground}
        fallen={{ x: 0, y: 0, turn: 2 }}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  stack: { alignItems: 'center', gap: 6, paddingVertical: 24 },
  block: {
    height: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: SHADOW.xl,
  },
  mark: { fontSize: 48, lineHeight: 48, fontWeight: '700' },
})
