/** Small round buttons under and beside a thread: like, plain action, join. */
import type { ReactNode } from 'react'
import { Pressable, StyleSheet } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated'

import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { alpha, ROSE } from '../../../theme/scale'
import { SHADOW } from '../../../theme/shadows'
import { useTheme } from '../../../theme/theme-context'
import { ScalePressable } from '../../../ui/primitives'
import { Text } from '../../../ui/typography/text'
import { HubIcon } from './hub-icon'
import { usePop } from './pop'

const HEART = { duration: 160, easing: Easing.out(Easing.quad) }

export function UpvotePill({
  count,
  upvoted,
  onPress,
}: {
  count: number
  upvoted: boolean
  onPress: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const reduced = useReducedMotion()
  const { pop, popStyle } = usePop(0.86, 340, 2.8)
  const lift = useSharedValue(0)
  const heart = useAnimatedStyle(() => ({ transform: [{ translateY: lift.value }] }))
  const ink = upvoted ? ROSE[500] : palette.foreground
  return (
    <Pressable
      onPress={() => {
        onPress()
        pop()
        if (reduced) return
        lift.value = 2
        lift.value = withSequence(withTiming(-3, HEART), withTiming(0, HEART))
      }}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={communityCopy[locale].upvoteLabel(count)}
      accessibilityState={{ selected: upvoted }}
    >
      <Animated.View
        style={[
          styles.pill,
          upvoted
            ? {
                borderColor: alpha(ROSE[500], 0.5),
                backgroundColor: alpha(ROSE[500], 0.14),
                boxShadow: `0 0 16px -4px ${alpha(ROSE[500], 0.45)}`,
              }
            : {
                borderColor: alpha(palette.border, 0.8),
                backgroundColor: alpha(palette.muted, 0.55),
              },
          popStyle,
        ]}
      >
        <Animated.View style={heart}>
          <HubIcon name="heart" filled={upvoted} color={ink} size={13} />
        </Animated.View>
        <Text style={[styles.text, styles.strong, { color: ink }]}>{count}</Text>
      </Animated.View>
    </Pressable>
  )
}

export function ActionPill({
  label,
  icon,
  onPress,
}: {
  label: string
  icon?: (color: string) => ReactNode
  /** without it the pill only shows a number */
  onPress?: () => void
}) {
  const { palette } = useTheme()
  return (
    <ScalePressable
      onPress={onPress}
      disabled={!onPress}
      scaleTo={0.95}
      hitSlop={6}
      accessibilityRole={onPress ? 'button' : 'text'}
      style={[
        styles.pill,
        { borderColor: alpha(palette.border, 0.8), backgroundColor: alpha(palette.muted, 0.55) },
      ]}
    >
      {icon?.(palette.foreground)}
      <Text accessibilityLiveRegion="polite" style={[styles.text, { color: palette.foreground }]}>
        {label}
      </Text>
    </ScalePressable>
  )
}

const JOIN_SIZES = {
  sm: { paddingHorizontal: 12, paddingVertical: 4, fontSize: 11, lineHeight: 14.67 },
  row: { paddingHorizontal: 14, paddingVertical: 4, fontSize: 12, lineHeight: 16 },
  md: { paddingHorizontal: 14, paddingVertical: 6, fontSize: 12, lineHeight: 16 },
} as const

export function JoinButton({
  joined,
  size = 'sm',
  onPress,
}: {
  joined: boolean
  size?: keyof typeof JOIN_SIZES
  onPress: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale].hub
  const { pop, popStyle } = usePop(0.88, 300, 2.4)
  const { fontSize, lineHeight, ...box } = JOIN_SIZES[size]
  return (
    <Pressable
      onPress={() => {
        onPress()
        pop()
      }}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityState={{ selected: joined }}
    >
      <Animated.View
        style={[
          styles.join,
          box,
          joined
            ? {
                borderWidth: 1,
                backgroundColor: palette.muted,
                borderColor: alpha(palette.border, 0.85),
              }
            : { backgroundColor: palette.primary, boxShadow: SHADOW.xs },
          popStyle,
        ]}
      >
        <Text
          style={[
            styles.strong,
            {
              fontSize,
              lineHeight,
              color: joined ? palette.foreground : palette.primaryForeground,
            },
          ]}
        >
          {joined ? m.joinedAction : m.joinAction}
        </Text>
      </Animated.View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  pill: {
    height: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
  },
  text: { fontSize: 12, lineHeight: 16, fontWeight: '500', fontVariant: ['tabular-nums'] },
  strong: { fontWeight: '600' },
  join: { borderRadius: 999 },
})
