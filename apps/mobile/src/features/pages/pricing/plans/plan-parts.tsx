/** Small parts shared by the two plan cards: tick list and action. */
import { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'

import { backOut } from '../../../../effects/timeline'
import { alpha, EMERALD, ZINC } from '../../../../theme/scale'
import { useTheme } from '../../../../theme/theme-context'
import { LuvaIcon } from '../../../../ui/icons'
import { Text } from '../../../../ui/typography/text'

function popEase(p: number): number {
  'worklet'
  return backOut(p, 2.2)
}

export function CheckDot({ onDark, index }: { onDark: boolean; index?: number }) {
  const dark = useTheme().resolved === 'dark' || onDark
  const reduced = useReducedMotion()
  const pops = index !== undefined && !reduced
  const scale = useSharedValue(pops ? 0 : 1)
  useEffect(() => {
    if (!pops) return
    scale.value = withDelay(300 + index * 140, withTiming(1, { duration: 450, easing: popEase }))
  }, [index, pops, scale])
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }))
  return (
    <View
      style={[
        styles.dot,
        { backgroundColor: dark ? alpha(EMERALD[400], 0.2) : alpha(EMERALD[500], 0.15) },
      ]}
    >
      <Animated.View style={style}>
        <LuvaIcon name="check" color={EMERALD[dark ? 300 : 600]} size={11} />
      </Animated.View>
    </View>
  )
}

export function PointList({
  points,
  onDark = false,
}: {
  points: readonly string[]
  onDark?: boolean
}) {
  const { palette } = useTheme()
  const color = onDark ? ZINC[100] : alpha(palette.foreground, 0.9)
  return (
    <View style={styles.points}>
      {points.map((point, index) => (
        <View key={point} style={styles.point}>
          <CheckDot onDark={onDark} index={onDark ? undefined : index} />
          <Text style={[styles.pointText, { color }]}>{point}</Text>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  points: { marginTop: 28, gap: 14 },
  point: { flexDirection: 'row', gap: 12 },
  pointText: { flex: 1, fontSize: 14, lineHeight: 24 },
})
