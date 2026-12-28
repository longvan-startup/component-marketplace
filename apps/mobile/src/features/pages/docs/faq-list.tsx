/** Question list of the FAQ page: like the browser's own details, each opens on its own. */
import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { Easing, useAnimatedStyle, withTiming } from 'react-native-reanimated'

import { useTheme } from '../../../theme/theme-context'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'

const TURN = { duration: 150, easing: Easing.bezier(0.4, 0, 0.2, 1) }

interface FaqItem {
  id: string
  q: string
  a: string
}

function FaqRow({ item, first }: { item: FaqItem; first: boolean }) {
  const { palette } = useTheme()
  const [open, setOpen] = useState(false)
  const cross = useAnimatedStyle(() => ({
    transform: [{ rotate: withTiming(open ? '45deg' : '0deg', TURN) }],
  }))
  return (
    <View style={first ? undefined : [styles.divided, { borderTopColor: palette.border }]}>
      <Pressable
        onPress={() => setOpen(!open)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        style={styles.head}
      >
        <Text style={[styles.question, { color: palette.foreground }]}>{item.q}</Text>
        <Animated.View style={cross}>
          <Text style={[styles.plus, { color: palette.primary }]}>+</Text>
        </Animated.View>
      </Pressable>
      {open ? (
        <Text style={[styles.answer, { color: palette.mutedForeground }]}>{item.a}</Text>
      ) : null}
    </View>
  )
}

export function FaqList({ items }: { items: readonly FaqItem[] }) {
  return (
    <View style={styles.list}>
      {items.map((item, index) => (
        <FaqRow key={item.id} item={item} first={index === 0} />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  /* Cancels the DocPage gap, so the lines of its header and links close the list. */
  list: { marginVertical: -40 },
  divided: { borderTopWidth: 1 },
  head: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 16,
  },
  question: { flexShrink: 1, fontSize: 16, lineHeight: 24, fontWeight: '500' },
  plus: { fontFamily: MONO, fontSize: 18, lineHeight: 18 },
  answer: { paddingBottom: 20, fontSize: 14, lineHeight: 24 },
})
