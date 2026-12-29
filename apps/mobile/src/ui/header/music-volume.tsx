/** Volume slider drawn as rising equalizer bars, one bar per step, like the web. */
import { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, { useSharedValue } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'

import { useLocale } from '../../i18n/locale-context'
import { layoutCopy } from '../../i18n/shell/layout'
import { COLOR_FADE } from '../../motion/color-fade'
import { useAmbient } from '../../shell/audio/ambient-context'
import { VOLUME_STEP, volumeAt } from '../../shell/audio/music-volume'
import { alpha } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { Text } from '../typography/text'

const BARS = Array.from({ length: 100 / VOLUME_STEP }, (_, index) => ({
  level: (index + 1) * VOLUME_STEP,
  height: 6 + index,
}))

export function MusicVolume() {
  const { palette } = useTheme()
  const m = layoutCopy[useLocale().locale]
  const { enabled, suspended, volume, changeVolume } = useAmbient()
  const shown = enabled ? volume : 0
  const width = useSharedValue(0)
  const last = useSharedValue(shown)

  useEffect(() => {
    last.value = shown
  }, [shown, last])

  const scrub = (x: number) => {
    'worklet'
    if (width.value === 0) return
    const next = volumeAt(x, width.value)
    if (next === last.value) return
    last.value = next
    scheduleOnRN(changeVolume, next)
  }
  /* answers from the first touch, so a tap on a bar works too */
  const drag = Gesture.Pan()
    .minDistance(0)
    .onBegin((event) => scrub(event.x))
    .onUpdate((event) => scrub(event.x))

  return (
    <View>
      <View style={styles.head}>
        <Text style={[styles.label, { color: palette.foreground }]}>
          {suspended ? m.musicPaused : m.musicVolume}
        </Text>
        <Text style={[styles.value, { color: palette.mutedForeground }]}>{shown}%</Text>
      </View>
      <GestureDetector gesture={drag}>
        <View
          collapsable={false}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={m.musicVolume}
          accessibilityValue={{ min: 0, max: 100, now: shown, text: `${shown}%` }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={(event) => {
            const step = event.nativeEvent.actionName === 'increment' ? VOLUME_STEP : -VOLUME_STEP
            changeVolume(Math.min(100, Math.max(0, shown + step)))
          }}
          onLayout={(event) => {
            width.value = event.nativeEvent.layout.width
          }}
          style={styles.slider}
        >
          {BARS.map((bar) => (
            <Animated.View
              key={bar.level}
              style={[
                COLOR_FADE,
                styles.bar,
                {
                  height: bar.height,
                  backgroundColor:
                    bar.level <= shown ? palette.primary : alpha(palette.mutedForeground, 0.35),
                },
              ]}
            />
          ))}
        </View>
      </GestureDetector>
    </View>
  )
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 },
  label: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  value: { fontSize: 12, lineHeight: 16, fontVariant: ['tabular-nums'] },
  slider: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    /* the tallest bar is 25px: this centres the row in the touch area */
    paddingBottom: 9.5,
  },
  bar: { width: 4, borderRadius: 2 },
})
