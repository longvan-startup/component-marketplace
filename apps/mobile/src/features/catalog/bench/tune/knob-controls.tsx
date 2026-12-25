/** Tuning panel of the popup. Rows rise in one after another. */
import { type ReactNode, useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated'

import type { DemoKnob, DemoValues } from '../../../../data/web-copy/demo'
import { useClock } from '../../../../effects/use-clock'
import { alpha } from '../../../../theme/scale'
import { useTheme } from '../../../../theme/theme-context'
import { Chip } from '../../../../ui/controls/chip'
import { Text } from '../../../../ui/typography/text'
import { RangeKnobRow } from './range-knob'

const RISE = { duration: 320, easing: Easing.out(Easing.poly(4)) }

function Row({ index, children }: { index: number; children: ReactNode }) {
  const reduced = useReducedMotion()
  const p = useSharedValue(reduced ? 1 : 0)
  useEffect(() => {
    if (!reduced) p.value = withDelay(index * 55, withTiming(1, RISE))
  }, [index, p, reduced])
  const style = useAnimatedStyle(() => ({
    opacity: p.value,
    transform: [{ translateY: 10 * (1 - p.value) }],
  }))
  return <Animated.View style={style}>{children}</Animated.View>
}

export function KnobControls({
  knobs,
  values,
  onChange,
}: {
  knobs: readonly DemoKnob[]
  values: DemoValues
  onChange: (key: string, value: number | string) => void
}) {
  const { palette } = useTheme()
  const clock = useClock(true)

  return (
    <View style={styles.list}>
      {knobs.map((knob, index) => (
        <Row key={knob.key} index={index}>
          {knob.type === 'range' ? (
            <RangeKnobRow
              knob={knob}
              value={Number(values[knob.key] ?? knob.default)}
              index={index}
              clock={clock}
              onChange={(next) => onChange(knob.key, next)}
            />
          ) : (
            <View
              style={[
                styles.enum,
                {
                  borderColor: alpha(palette.border, 0.65),
                  backgroundColor: alpha(palette.background, 0.6),
                },
              ]}
            >
              <Text style={[styles.label, { color: palette.foreground }]}>{knob.label}</Text>
              <View style={styles.options}>
                {knob.options.map((option) => (
                  <Chip
                    key={option.value}
                    label={option.label}
                    selected={String(values[knob.key] ?? knob.default) === option.value}
                    onPress={() => onChange(knob.key, option.value)}
                  />
                ))}
              </View>
            </View>
          )}
        </Row>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  enum: { gap: 10, borderRadius: 16, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12 },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
})
