/** Question list with hairlines. Answers open with the web's 0.3s curve. */
import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

import { alpha } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { LuvaIcon } from '../../ui/icons'
import { Text } from '../../ui/typography/text'

const TIMING = { duration: 300, easing: Easing.bezier(0.23, 1, 0.32, 1) }

export interface AccordionItem {
  id: string
  question: string
  answer: string
}

function Row({
  item,
  open,
  onToggle,
}: {
  item: AccordionItem
  open: boolean
  onToggle: () => void
}) {
  const { palette } = useTheme()
  const reduced = useReducedMotion()
  const progress = useSharedValue(open ? 1 : 0)
  const height = useSharedValue(0)
  useEffect(() => {
    const to = open ? 1 : 0
    progress.value = reduced ? to : withTiming(to, TIMING)
  }, [open, progress, reduced])

  const panel = useAnimatedStyle(() => ({
    height: height.value * progress.value,
    opacity: progress.value,
  }))
  const text = useAnimatedStyle(() => ({
    transform: [{ translateY: -6 * (1 - progress.value) }],
  }))
  const cross = useAnimatedStyle(() => ({
    transform: [{ rotate: `${45 * progress.value}deg` }],
  }))

  return (
    <View style={[styles.row, { borderBottomColor: alpha(palette.border, 0.8) }]}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={styles.head}
      >
        <Text style={[styles.question, { color: palette.foreground }]}>{item.question}</Text>
        <Animated.View style={[styles.cross, cross]}>
          <LuvaIcon
            name="plus"
            color={open ? palette.foreground : palette.mutedForeground}
            size={15}
          />
        </Animated.View>
      </Pressable>
      <Animated.View
        style={[styles.panel, panel]}
        accessibilityElementsHidden={!open}
        importantForAccessibility={open ? 'auto' : 'no-hide-descendants'}
      >
        <Animated.View
          onLayout={(event) => {
            height.value = event.nativeEvent.layout.height
          }}
          style={[styles.measure, text]}
        >
          <Text style={[styles.answer, { color: palette.mutedForeground }]}>{item.answer}</Text>
        </Animated.View>
      </Animated.View>
    </View>
  )
}

export function Accordion({
  items,
  initialId = null,
}: {
  items: readonly AccordionItem[]
  initialId?: string | null
}) {
  const { palette } = useTheme()
  const [openId, setOpenId] = useState(initialId)
  return (
    <View style={[styles.list, { borderTopColor: alpha(palette.border, 0.8) }]}>
      {items.map((item) => (
        <Row
          key={item.id}
          item={item}
          open={item.id === openId}
          onToggle={() => setOpenId((current) => (current === item.id ? null : item.id))}
        />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  list: { borderTopWidth: 1 },
  row: { borderBottomWidth: 1 },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 20,
  },
  cross: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  question: { flex: 1, fontSize: 14, lineHeight: 20, fontWeight: '600' },
  panel: { overflow: 'hidden' },
  measure: { position: 'absolute', left: 0, right: 0 },
  answer: { fontSize: 14, lineHeight: 24, paddingBottom: 20, paddingRight: 32 },
})
