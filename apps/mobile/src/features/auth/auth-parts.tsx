/** Heading, footer link and the fade used when one auth page replaces another. */
import { type ReactNode, useEffect, useRef } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

import { useTheme } from '../../theme/theme-context'
import { Text } from '../../ui/typography/text'

const RISE_PX = 10
const FADE = { duration: 450, easing: Easing.out(Easing.quad) }

/** The first page shows as is; later ones fade in and rise a little. */
export function RouteFade({ name, children }: { name: string; children: ReactNode }) {
  const reduced = useReducedMotion()
  const shown = useSharedValue(1)
  const last = useRef(name)
  useEffect(() => {
    if (last.current === name) return
    last.current = name
    if (reduced) return
    shown.value = 0
    shown.value = withTiming(1, FADE)
  }, [name, reduced, shown])
  const style = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ translateY: RISE_PX * (1 - shown.value) }],
  }))
  return <Animated.View style={[styles.stack, style]}>{children}</Animated.View>
}

export function AuthHeading({ title, subtitle }: { title: string; subtitle?: string }) {
  const { palette } = useTheme()
  return (
    <View style={styles.heading}>
      <Text accessibilityRole="header" style={[styles.title, { color: palette.foreground }]}>
        {title}
      </Text>
      {subtitle ? (
        <Text style={[styles.small, { color: palette.mutedForeground }]}>{subtitle}</Text>
      ) : null}
    </View>
  )
}

/** "No account yet? Sign up": a line with its link at the end. */
export function AuthFoot({
  text,
  link,
  onPress,
}: {
  text?: string
  link: string
  onPress: () => void
}) {
  const { palette } = useTheme()
  return (
    <Text style={[styles.small, styles.foot, { color: palette.mutedForeground }]}>
      {text ? `${text} ` : null}
      <Text
        onPress={onPress}
        accessibilityRole="link"
        style={[styles.small, styles.link, { color: palette.primary }]}
      >
        {link}
      </Text>
    </Text>
  )
}

const styles = StyleSheet.create({
  stack: { gap: 20 },
  heading: { gap: 6 },
  title: { fontSize: 24, lineHeight: 32, fontWeight: '700' },
  small: { fontSize: 13, lineHeight: 20 },
  foot: { textAlign: 'center' },
  link: { fontWeight: '500' },
})
