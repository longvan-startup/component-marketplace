/** A row of the channel list, and the small heading over a group of rows. */
import { Pressable, StyleSheet, View } from 'react-native'

import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'
import { HubIcon } from '../parts/hub-icon'

export function ChannelItem({
  label,
  icon,
  active = false,
  bar = false,
  compact = false,
  onPress,
}: {
  label: string
  icon?: 'forum' | 'megaphone' | 'hash'
  active?: boolean
  /** thin mark on the left edge of the active row */
  bar?: boolean
  /** the tighter row of a component group */
  compact?: boolean
  onPress: () => void
}) {
  const { palette } = useTheme()
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={({ pressed }) => [
        styles.item,
        compact && styles.compact,
        active
          ? { backgroundColor: alpha(palette.primary, 0.14) }
          : pressed && { backgroundColor: alpha(palette.muted, 0.75) },
      ]}
    >
      {active && bar ? <View style={[styles.bar, { backgroundColor: palette.primary }]} /> : null}
      {icon ? (
        <View style={active ? null : styles.faint}>
          <HubIcon
            name={icon}
            color={active ? palette.primary : palette.mutedForeground}
            size={compact ? 15 : 16}
          />
        </View>
      ) : null}
      <Text
        numberOfLines={1}
        style={[
          styles.label,
          active
            ? [styles.strong, { color: palette.foreground }]
            : { color: palette.mutedForeground },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  )
}

export function GroupHeading({ title, color }: { title: string; color?: string }) {
  const { palette } = useTheme()
  return <Text style={[styles.heading, { color: color ?? palette.mutedForeground }]}>{title}</Text>
}

const styles = StyleSheet.create({
  item: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  compact: { gap: 8, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 6 },
  bar: {
    position: 'absolute',
    left: 0,
    top: 8,
    bottom: 8,
    width: 3,
    borderTopRightRadius: 999,
    borderBottomRightRadius: 999,
  },
  faint: { opacity: 0.7 },
  label: { flexShrink: 1, fontSize: 14, lineHeight: 20, fontWeight: '400' },
  strong: { fontWeight: '600' },
  heading: {
    fontSize: 11,
    lineHeight: 16.5,
    fontWeight: '600',
    letterSpacing: 0.55,
    textTransform: 'uppercase',
  },
})
