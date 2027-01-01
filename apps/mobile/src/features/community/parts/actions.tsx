/** Actions of a post and a group, as bare text and icons: like, plain action, join. */
import type { ReactNode } from 'react'
import { Pressable, StyleSheet } from 'react-native'
import Animated from 'react-native-reanimated'

import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { ROSE } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Button } from '../../../ui/controls/button'
import { Text } from '../../../ui/typography/text'
import { HubIcon } from './hub-icon'
import { usePop } from './pop'

export function LikeButton({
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
  const { pop, popStyle } = usePop(0.86, 340, 2.8)
  const ink = upvoted ? ROSE[500] : palette.mutedForeground
  return (
    <Pressable
      onPress={() => {
        onPress()
        pop()
      }}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={communityCopy[locale].upvoteLabel(count)}
      accessibilityState={{ selected: upvoted }}
    >
      <Animated.View style={[styles.action, popStyle]}>
        <HubIcon name="heart" filled={upvoted} color={ink} size={16} />
        <Text style={[styles.text, { color: ink }]}>{count}</Text>
      </Animated.View>
    </Pressable>
  )
}

export function TextAction({
  label,
  accessibilityLabel,
  icon,
  onPress,
}: {
  label: string
  accessibilityLabel?: string
  icon?: (color: string) => ReactNode
  onPress: () => void
}) {
  const { palette } = useTheme()
  return (
    <Pressable
      onPress={onPress}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={styles.action}
    >
      {({ pressed }) => {
        const ink = pressed ? palette.foreground : palette.mutedForeground
        return (
          <>
            {icon?.(ink)}
            <Text accessibilityLiveRegion="polite" style={[styles.text, { color: ink }]}>
              {label}
            </Text>
          </>
        )
      }}
    </Pressable>
  )
}

/** `plain` is for a list, where a box on every row would be a wall of buttons. */
export function JoinButton({
  joined,
  plain = false,
  group,
  onPress,
}: {
  joined: boolean
  plain?: boolean
  /** Names the group on the button, where the page around it is about something else. */
  group?: string
  onPress: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale].hub
  if (plain) {
    return (
      <Pressable
        onPress={onPress}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityState={{ selected: joined }}
        style={styles.action}
      >
        <Text
          style={[
            styles.text,
            joined ? { color: palette.mutedForeground } : [styles.join, { color: palette.primary }],
          ]}
        >
          {joined ? m.joined : m.join}
        </Text>
      </Pressable>
    )
  }
  return (
    <Button
      size="sm"
      variant={joined ? 'ghost' : group ? 'primary' : 'secondary'}
      label={joined ? m.joined : group ? m.joinGroup(group) : m.join}
      onPress={onPress}
    />
  )
}

const styles = StyleSheet.create({
  action: { minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 6 },
  join: { fontWeight: '500' },
  text: { fontSize: 14, lineHeight: 20, fontVariant: ['tabular-nums'] },
})
