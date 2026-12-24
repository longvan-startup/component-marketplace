import type { ReactNode } from 'react'
import {
  ActivityIndicator,
  Pressable,
  type PressableProps,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'
import { TACTILE_SPRING } from '../motion/springs'
import { useTheme } from '../theme/theme-context'
import { LAYOUT, RADII, SPACING } from '../theme/tokens'
import { Text } from './typography/text'

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

interface ScalePressableProps extends Omit<PressableProps, 'style'> {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  scaleTo?: number
}

export function ScalePressable({
  children,
  style,
  scaleTo = 0.97,
  onPressIn,
  onPressOut,
  ...rest
}: ScalePressableProps) {
  const scale = useSharedValue(1)

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  return (
    <AnimatedPressable
      /* fades the box and its text as one, like CSS opacity */
      needsOffscreenAlphaCompositing={Boolean(rest.disabled)}
      {...rest}
      onPressIn={(event) => {
        scale.value = withSpring(scaleTo, TACTILE_SPRING)
        onPressIn?.(event)
      }}
      onPressOut={(event) => {
        scale.value = withSpring(1, TACTILE_SPRING)
        onPressOut?.(event)
      }}
      style={[animatedStyle, style]}
    >
      {children}
    </AnimatedPressable>
  )
}

export function TierBadge({ tier, label }: { tier: 'free' | 'pro'; label: string }) {
  const { palette } = useTheme()
  const isPro = tier === 'pro'
  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: isPro ? palette.primarySoft : palette.accentSoft,
          borderColor: isPro ? palette.primary : palette.accent,
        },
      ]}
    >
      <Text style={[styles.badgeText, { color: isPro ? palette.primary : palette.accent }]}>
        {label}
      </Text>
    </View>
  )
}

const VERNIER_TICKS = Array.from({ length: 19 }, (_, i) => ({
  id: `tick-${i}`,
  isMajor: i % 6 === 0,
}))

export function VernierRule() {
  const { palette } = useTheme()
  return (
    <View style={styles.vernierRow} accessibilityElementsHidden>
      {VERNIER_TICKS.map((tick) => (
        <View
          key={tick.id}
          style={{
            width: 1.5,
            height: tick.isMajor ? 10 : 5,
            borderRadius: 1,
            backgroundColor: tick.isMajor ? palette.primary : palette.border,
          }}
        />
      ))}
    </View>
  )
}

interface StateNoticeProps {
  kind: 'loading' | 'empty' | 'error'
  title: string
  body?: string
  actionLabel?: string
  onAction?: () => void
}

export function StateNotice({ kind, title, body, actionLabel, onAction }: StateNoticeProps) {
  const { palette } = useTheme()
  return (
    <View
      style={[
        styles.notice,
        {
          backgroundColor: palette.surface,
          borderColor: kind === 'error' ? palette.danger : palette.border,
        },
      ]}
    >
      {kind === 'loading' ? <ActivityIndicator size="small" color={palette.primary} /> : null}
      <Text style={[styles.noticeTitle, { color: palette.foreground }]}>{title}</Text>
      {body ? (
        <Text style={[styles.noticeBody, { color: palette.mutedForeground }]}>{body}</Text>
      ) : null}
      {actionLabel && onAction ? (
        <ScalePressable
          onPress={onAction}
          accessibilityRole="button"
          accessibilityLabel={actionLabel}
          style={[styles.noticeButton, { backgroundColor: palette.primary }]}
        >
          <Text style={[styles.noticeButtonText, { color: palette.primaryForeground }]}>
            {actionLabel}
          </Text>
        </ScalePressable>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADII.chip,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 11,
    lineHeight: 16.5,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  vernierRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingVertical: SPACING.xs,
  },
  notice: {
    borderRadius: RADII.card,
    borderWidth: 1,
    padding: SPACING.xl,
    alignItems: 'center',
    gap: SPACING.sm,
  },
  noticeTitle: {
    fontSize: 15,
    lineHeight: 22.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  noticeBody: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  noticeButton: {
    marginTop: SPACING.xs,
    minHeight: LAYOUT.minTapTarget,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADII.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeButtonText: {
    fontSize: 13,
    lineHeight: 19.5,
    fontWeight: '700',
  },
})
