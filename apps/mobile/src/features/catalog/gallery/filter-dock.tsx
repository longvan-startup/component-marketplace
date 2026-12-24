/**
 * Segmented filter. The active pill springs to the new option with a small
 * squash and a light sweep, and a count pops when its number changes.
 */
import { useEffect, useRef, useState } from 'react'
import { type LayoutRectangle, StyleSheet, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

import { backOut, lerp } from '../../../effects/timeline'
import { alpha } from '../../../theme/scale'
import { SHADOW } from '../../../theme/shadows'
import { useTheme } from '../../../theme/theme-context'
import { DockPill } from '../../../ui/dock/dock-pill'
import { ScalePressable } from '../../../ui/primitives'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'

function Count({ value, active }: { value: number; active: boolean }) {
  const { palette } = useTheme()
  const reduced = useReducedMotion()
  const previous = useRef(value)
  const pop = useSharedValue(1)
  useEffect(() => {
    if (previous.current === value) return
    previous.current = value
    if (reduced) return
    pop.value = 0
    pop.value = withTiming(1, { duration: 240, easing: Easing.linear })
  }, [value, pop, reduced])
  const style = useAnimatedStyle(() => ({
    transform: [{ scale: lerp(1.2, 1, backOut(pop.value, 2)) }],
  }))
  return (
    <Animated.View
      style={[
        styles.count,
        { backgroundColor: active ? alpha(palette.primaryForeground, 0.18) : palette.muted },
        style,
      ]}
    >
      <Text
        style={[
          styles.countText,
          { color: active ? palette.primaryForeground : palette.mutedForeground },
        ]}
      >
        {value}
      </Text>
    </Animated.View>
  )
}

export interface DockOption<T extends string> {
  id: T
  label: string
  count?: number
}

export function FilterDock<T extends string>({
  label,
  options,
  active,
  tone,
  onChange,
}: {
  label: string
  options: readonly DockOption<T>[]
  active: T
  tone: 'primary' | 'foreground'
  onChange: (id: T) => void
}) {
  const { palette } = useTheme()
  const [boxes, setBoxes] = useState<Partial<Record<T, LayoutRectangle>>>({})
  const target = boxes[active]
  const pill = tone === 'primary' ? palette.primary : palette.foreground
  const ink = tone === 'primary' ? palette.primaryForeground : palette.background
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      style={[
        styles.dock,
        { backgroundColor: palette.surface, borderColor: alpha(palette.border, 0.8) },
      ]}
    >
      {target ? <DockPill target={target} color={pill} sheen={ink} /> : null}
      {options.map((option) => {
        const selected = option.id === active
        return (
          <View
            key={option.id}
            onLayout={(event) => {
              const box = event.nativeEvent.layout
              setBoxes((current) => ({ ...current, [option.id]: box }))
            }}
          >
            <ScalePressable
              onPress={() => onChange(option.id)}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              style={styles.option}
            >
              <Text
                style={[
                  styles.optionText,
                  tone === 'foreground' && styles.small,
                  { color: selected ? ink : palette.mutedForeground },
                ]}
              >
                {option.label}
              </Text>
              {option.count === undefined ? null : <Count value={option.count} active={selected} />}
            </ScalePressable>
          </View>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  dock: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 4,
    borderRadius: 16,
    borderWidth: 1,
    padding: 6,
    boxShadow: SHADOW.xs,
  },
  option: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  optionText: { fontSize: 14, lineHeight: 20, fontWeight: '500' },
  small: { fontSize: 12, lineHeight: 16, fontWeight: '600' },
  count: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  countText: { fontFamily: MONO, fontSize: 11, lineHeight: 15 },
})
