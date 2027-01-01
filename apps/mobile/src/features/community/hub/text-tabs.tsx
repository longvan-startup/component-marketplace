/** Words with a line under the open one. They scroll sideways when they do not fit. */
import { useState } from 'react'
import { Pressable, ScrollView, StyleSheet } from 'react-native'
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated'

import { BAR_SLIDE } from '../../../shell/chrome-context'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'

interface Box {
  x: number
  width: number
}

export function TextTabs<T extends string>({
  label,
  items,
  value,
  onSelect,
}: {
  label: string
  items: readonly { id: T; label: string }[]
  value: T
  onSelect: (id: T) => void
}) {
  const { palette } = useTheme()
  const [boxes, setBoxes] = useState<Partial<Record<T, Box>>>({})
  const box = boxes[value]
  const line = useAnimatedStyle(() => ({
    opacity: box ? 1 : 0,
    width: withTiming(box?.width ?? 0, BAR_SLIDE),
    transform: [{ translateX: withTiming(box?.x ?? 0, BAR_SLIDE) }],
  }))
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      accessibilityRole="tablist"
      accessibilityLabel={label}
      style={styles.bar}
      contentContainerStyle={styles.row}
    >
      {items.map((item) => {
        const on = item.id === value
        return (
          <Pressable
            key={item.id}
            onPress={() => onSelect(item.id)}
            onLayout={(event) => {
              const { x, width } = event.nativeEvent.layout
              setBoxes((current) => ({ ...current, [item.id]: { x, width } }))
            }}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            style={styles.tab}
          >
            <Text
              style={[
                styles.text,
                on
                  ? [styles.on, { color: palette.foreground }]
                  : { color: palette.mutedForeground },
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        )
      })}
      <Animated.View style={[styles.line, { backgroundColor: palette.foreground }, line]} />
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  bar: { flexGrow: 0, marginHorizontal: -16 },
  row: { gap: 20, paddingHorizontal: 16 },
  tab: { minHeight: 44, justifyContent: 'center' },
  text: { fontSize: 15, lineHeight: 22 },
  on: { fontWeight: '600' },
  line: { position: 'absolute', left: 0, bottom: 0, height: 2, borderRadius: 1 },
})
