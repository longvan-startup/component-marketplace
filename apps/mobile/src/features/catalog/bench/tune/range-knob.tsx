/** Slider row: flowing violet bar, tilting block thumb and a popping value badge. */
import { LinearGradient } from 'expo-linear-gradient'
import { useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withTiming,
} from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'

import type { RangeKnob } from '../../../../data/web-copy/demo'
import { backOut, clamp01 } from '../../../../effects/timeline'
import { alpha, VIOLET, WHITE } from '../../../../theme/scale'
import { useTheme } from '../../../../theme/theme-context'
import { Text } from '../../../../ui/typography/text'
import { KnobBadge } from './knob-badge'
import { ratioOf, valueAt } from './knob-math'
import { RangeTrack } from './range-track'

function settle(p: number): number {
  'worklet'
  return backOut(p, 2.4)
}

export function RangeKnobRow({
  knob,
  value,
  index,
  clock,
  onChange,
}: {
  knob: RangeKnob
  value: number
  index: number
  clock: SharedValue<number>
  onChange: (value: number) => void
}) {
  const { palette } = useTheme()
  const [dragging, setDragging] = useState(false)
  const width = useSharedValue(0)
  const ratio = useSharedValue(ratioOf(knob, value))
  const last = useSharedValue(value)
  const tilt = useSharedValue(0)
  const badge = useSharedValue(1)
  const pulse = useSharedValue(0)
  const grab = useSharedValue(1)

  useEffect(() => {
    ratio.value = ratioOf(knob, value)
    last.value = value
  }, [knob, value, ratio, last])

  const { min, max, step } = knob
  const scrub = (x: number) => {
    'worklet'
    if (width.value === 0) return
    const next = valueAt({ min, max, step }, clamp01(x / width.value))
    if (next === last.value) return
    const direction = Math.sign(next - last.value)
    last.value = next
    ratio.value = ratioOf({ min, max }, next)
    tilt.value = withSequence(
      withTiming(direction * 9, { duration: 120 }),
      withDelay(20, withTiming(0, { duration: 320, easing: settle })),
    )
    badge.value = withSequence(
      withTiming(1.14, { duration: 100 }),
      withTiming(1, { duration: 200, easing: settle }),
    )
    pulse.value = withSequence(withTiming(0.95, { duration: 80 }), withTiming(0, { duration: 280 }))
    scheduleOnRN(onChange, next)
  }
  const pan = Gesture.Pan()
    .activeOffsetX([-4, 4])
    .failOffsetY([-10, 10])
    .onStart((event) => {
      grab.value = withTiming(1.15, { duration: 150 })
      scheduleOnRN(setDragging, true)
      scrub(event.x)
    })
    .onUpdate((event) => scrub(event.x))
    .onFinalize(() => {
      grab.value = withTiming(1, { duration: 150 })
      scheduleOnRN(setDragging, false)
    })
  const tap = Gesture.Tap().onEnd((event) => scrub(event.x))

  const thumb = useAnimatedStyle(() => ({
    transform: [
      { translateX: ratio.value * width.value - 11 },
      { rotate: `${tilt.value}deg` },
      { scale: grab.value },
    ],
  }))
  const nudge = (direction: 1 | -1) =>
    onChange(Math.min(max, Math.max(min, valueAt(knob, ratioOf(knob, value + direction * step)))))

  return (
    <View
      style={[
        styles.row,
        dragging
          ? {
              borderColor: alpha(palette.primary, 0.6),
              backgroundColor: palette.background,
              boxShadow: `0 0 24px ${alpha(VIOLET[500], 0.24)}`,
            }
          : {
              borderColor: alpha(palette.border, 0.65),
              backgroundColor: alpha(palette.background, 0.6),
            },
      ]}
    >
      <View style={styles.head}>
        <Text style={[styles.label, { color: palette.foreground }]}>{knob.label}</Text>
        <KnobBadge value={value} active={dragging} scale={badge} />
      </View>
      <GestureDetector gesture={Gesture.Exclusive(pan, tap)}>
        <View
          collapsable={false}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={knob.label}
          accessibilityValue={{ min, max, now: value }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(event) =>
            nudge(event.nativeEvent.actionName === 'increment' ? 1 : -1)
          }
          onLayout={(event) => {
            width.value = event.nativeEvent.layout.width
          }}
          style={styles.touch}
        >
          <RangeTrack
            percent={ratioOf(knob, value) * 100}
            ratio={ratio}
            width={width}
            pulse={pulse}
            clock={clock}
            index={index}
          />
          <Animated.View
            pointerEvents="none"
            style={[
              styles.thumb,
              dragging && { boxShadow: `0 0 0 4px ${alpha(palette.primary, 0.35)}` },
              thumb,
            ]}
          >
            <LinearGradient
              colors={[VIOLET[400], VIOLET[600], VIOLET[800]]}
              style={[StyleSheet.absoluteFill, styles.thumbFill]}
            />
            <View style={styles.core} />
          </Animated.View>
        </View>
      </GestureDetector>
    </View>
  )
}

const styles = StyleSheet.create({
  row: { gap: 10, borderRadius: 16, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  touch: { height: 32, justifyContent: 'center' },
  thumb: {
    position: 'absolute',
    left: 0,
    width: 22,
    height: 22,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: `0 4px 14px ${alpha(VIOLET[600], 0.55)}`,
  },
  thumbFill: { borderRadius: 6, borderWidth: 1, borderColor: alpha(WHITE, 0.45) },
  core: { width: 8, height: 8, borderRadius: 2.5, backgroundColor: alpha(WHITE, 0.95) },
})
