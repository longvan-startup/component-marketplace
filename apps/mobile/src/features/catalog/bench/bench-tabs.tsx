/** Autoplay / try it / code switch with a sliding thumb. */
import { useEffect, useRef, useState } from 'react'
import { type LayoutRectangle, Pressable, StyleSheet, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

import { benchCopy } from '../../../i18n/catalog/bench'
import { useLocale } from '../../../i18n/locale-context'
import { alpha, BLACK } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'

export type BenchView = 'animate' | 'preview' | 'code'

export function BenchTabs({
  view,
  hasCode,
  onChange,
}: {
  view: BenchView
  hasCode: boolean
  onChange: (view: BenchView) => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = benchCopy[locale].popup
  const reduced = useReducedMotion()
  const [boxes, setBoxes] = useState<Partial<Record<BenchView, LayoutRectangle>>>({})
  const placed = useRef(false)
  const left = useSharedValue(0)
  const width = useSharedValue(0)
  const box = boxes[view]

  useEffect(() => {
    if (!box) return
    const config = {
      duration: placed.current && !reduced ? 240 : 0,
      easing: Easing.out(Easing.poly(4)),
    }
    placed.current = true
    left.value = withTiming(box.x, config)
    width.value = withTiming(box.width, config)
  }, [box, left, width, reduced])

  const thumb = useAnimatedStyle(() => ({
    width: width.value,
    transform: [{ translateX: left.value }],
  }))
  const tabs = [
    { id: 'animate' as const, text: m.animate },
    { id: 'preview' as const, text: m.preview },
    ...(hasCode ? [{ id: 'code' as const, text: '</>' }] : []),
  ]
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={m.chooseView}
      style={[
        styles.group,
        { backgroundColor: alpha(palette.muted, 0.8), borderColor: alpha(palette.border, 0.8) },
      ]}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.thumb,
          { backgroundColor: palette.surface, borderColor: alpha(palette.primary, 0.25) },
          thumb,
        ]}
      />
      {tabs.map((tab) => (
        <Pressable
          key={tab.id}
          onPress={() => onChange(tab.id)}
          onLayout={(event) => {
            const { layout } = event.nativeEvent
            setBoxes((current) => ({ ...current, [tab.id]: layout }))
          }}
          hitSlop={{ top: 8, bottom: 8 }}
          accessibilityRole="tab"
          accessibilityState={{ selected: view === tab.id }}
          accessibilityLabel={tab.id === 'code' ? m.code : tab.text}
          style={styles.tab}
        >
          <Text
            style={[
              styles.text,
              tab.id === 'code' && styles.code,
              { color: view === tab.id ? palette.foreground : palette.mutedForeground },
            ]}
          >
            {tab.text}
          </Text>
        </Pressable>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  group: { flexDirection: 'row', gap: 4, borderRadius: 999, borderWidth: 1, padding: 4 },
  thumb: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 0,
    borderRadius: 999,
    borderWidth: 1,
    boxShadow: `0 1px 2px ${alpha(BLACK, 0.08)}`,
  },
  tab: { minHeight: 32, justifyContent: 'center', borderRadius: 999, paddingHorizontal: 12 },
  text: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  code: { fontFamily: MONO },
})
