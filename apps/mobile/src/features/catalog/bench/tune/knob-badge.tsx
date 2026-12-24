/** The value of a slider, popping when it changes. */
import { StyleSheet } from 'react-native'
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated'

import { alpha } from '../../../../theme/scale'
import { useTheme } from '../../../../theme/theme-context'
import { MONO } from '../../../../ui/typography/fonts'
import { Text } from '../../../../ui/typography/text'

export function KnobBadge({
  value,
  active,
  scale,
}: {
  value: number
  active: boolean
  scale: SharedValue<number>
}) {
  const { palette } = useTheme()
  const badgeStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }))
  return (
    <Animated.View
      style={[
        styles.badge,
        {
          backgroundColor: active ? palette.primary : palette.surface,
          borderColor: active ? alpha(palette.primary, 0.6) : palette.border,
        },
        badgeStyle,
      ]}
    >
      <Text
        style={[styles.value, { color: active ? palette.primaryForeground : palette.foreground }]}
      >
        {value}
      </Text>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  badge: {
    minWidth: 40,
    alignItems: 'center',
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  value: { fontFamily: MONO, fontSize: 12, lineHeight: 16, fontWeight: '700' },
})
