/** Small links under a chat message. A hidden one keeps its room, as on the web. */
import { Pressable, StyleSheet } from 'react-native'
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated'

import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'

export function RowLink({
  label,
  tone = 'code',
  shown = true,
  onPress,
}: {
  label: string
  tone?: 'code' | 'primary' | 'quiet'
  shown?: boolean
  onPress: () => void
}) {
  const { palette } = useTheme()
  const fade = useAnimatedStyle(() => ({
    opacity: withTiming(shown ? 1 : 0, { duration: 150 }),
  }))
  const look = {
    code: { borderColor: palette.border, backgroundColor: palette.surface },
    primary: {
      borderColor: alpha(palette.primary, 0.35),
      backgroundColor: alpha(palette.primary, 0.1),
    },
    quiet: { borderColor: alpha(palette.border, 0.75), backgroundColor: palette.surface },
  }[tone]
  const text = {
    code: { color: alpha(palette.foreground, 0.85), fontFamily: MONO },
    primary: { color: palette.primary, fontWeight: '500' },
    quiet: { color: palette.mutedForeground, fontWeight: '500' },
  } as const
  return (
    <Animated.View
      style={fade}
      pointerEvents={shown ? 'auto' : 'none'}
      accessibilityElementsHidden={!shown}
      importantForAccessibility={shown ? 'auto' : 'no-hide-descendants'}
    >
      <Pressable
        onPress={onPress}
        hitSlop={8}
        accessibilityRole="link"
        style={[styles.link, look, tone === 'quiet' && styles.quiet]}
      >
        <Text style={[styles.text, text[tone]]}>{label}</Text>
      </Pressable>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  link: { borderRadius: 6, borderWidth: 1, paddingHorizontal: 10, paddingVertical: 2 },
  quiet: { paddingHorizontal: 8 },
  text: { fontSize: 11, lineHeight: 16.5 },
})
