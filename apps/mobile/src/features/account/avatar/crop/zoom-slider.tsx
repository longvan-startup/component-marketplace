/** Plain range slider: a violet bar with a round thumb. */
import { StyleSheet, View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated'

import { clamp01 } from '../../../../effects/timeline'
import { useTheme } from '../../../../theme/theme-context'
import { Text } from '../../../../ui/typography/text'

const THUMB = 16

export function ZoomSlider({
  label,
  progress,
  onZoom,
}: {
  label: string
  progress: SharedValue<number>
  /** a worklet: gets the position from 0 to 1 */
  onZoom: (progress: number) => void
}) {
  const { palette } = useTheme()
  const width = useSharedValue(0)
  const slide = (x: number) => {
    'worklet'
    const room = width.value - THUMB
    if (room > 0) onZoom(clamp01((x - THUMB / 2) / room))
  }
  const pan = Gesture.Pan()
    .minDistance(0)
    .onBegin((event) => slide(event.x))
    .onUpdate((event) => slide(event.x))
  const thumb = useAnimatedStyle(() => ({
    transform: [{ translateX: progress.value * Math.max(0, width.value - THUMB) }],
  }))
  const bar = useAnimatedStyle(() => ({
    width: THUMB / 2 + progress.value * Math.max(0, width.value - THUMB),
  }))
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: palette.mutedForeground }]}>{label}</Text>
      <GestureDetector gesture={pan}>
        <View
          collapsable={false}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={label}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(event) => {
            const step = event.nativeEvent.actionName === 'increment' ? 0.1 : -0.1
            onZoom(clamp01(progress.value + step))
          }}
          onLayout={(event) => {
            width.value = event.nativeEvent.layout.width
          }}
          hitSlop={19}
          style={styles.touch}
        >
          <View style={[styles.track, { backgroundColor: palette.border }]}>
            <Animated.View style={[styles.bar, { backgroundColor: palette.primary }, bar]} />
          </View>
          <Animated.View style={[styles.thumb, { backgroundColor: palette.primary }, thumb]} />
        </View>
      </GestureDetector>
    </View>
  )
}

const styles = StyleSheet.create({
  field: { flex: 1, gap: 6 },
  label: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  touch: { height: 6, justifyContent: 'center' },
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  bar: { height: 6 },
  thumb: { position: 'absolute', left: 0, width: THUMB, height: THUMB, borderRadius: THUMB / 2 },
})
