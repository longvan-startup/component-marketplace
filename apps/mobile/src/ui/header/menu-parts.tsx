/** Rows of the open menu and their staggered entrance. */
import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated'

import { quartOut, segment } from '../../effects/timeline'
import { alpha } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { type IconName, LuvaIcon } from '../icons'
import { Text } from '../typography/text'

export function Reveal({
  index,
  t,
  children,
}: {
  index: number
  t: SharedValue<number>
  children: ReactNode
}) {
  const style = useAnimatedStyle(() => {
    const p = quartOut(segment(t.value, 0.05 + index * 0.04, 0.35))
    return { opacity: p, transform: [{ translateY: 10 * (1 - p) }] }
  })
  return <Animated.View style={style}>{children}</Animated.View>
}

export function MenuRow({
  label,
  icon,
  active = false,
  danger = false,
  disabled = false,
  onPress,
}: {
  label: string
  icon?: IconName
  active?: boolean
  danger?: boolean
  disabled?: boolean
  onPress: () => void
}) {
  const { palette } = useTheme()
  const ink = danger ? palette.danger : active && !icon ? palette.primary : palette.foreground
  const chip = danger ? palette.danger : active ? palette.primary : palette.mutedForeground
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole={danger ? 'button' : 'link'}
      accessibilityState={{ selected: active, disabled }}
      style={({ pressed }) => [
        styles.row,
        active && !icon && { backgroundColor: alpha(palette.primary, 0.12) },
        pressed && { backgroundColor: danger ? alpha(palette.danger, 0.1) : palette.muted },
        disabled && styles.disabled,
      ]}
    >
      {icon ? (
        <View
          style={[
            styles.icon,
            { backgroundColor: danger || active ? alpha(chip, 0.12) : palette.muted },
          ]}
        >
          <LuvaIcon name={icon} color={chip} size={16} />
        </View>
      ) : null}
      <Text numberOfLines={1} style={[styles.label, { color: ink }]}>
        {label}
      </Text>
      {danger ? null : (
        <LuvaIcon
          name="chevron-right"
          color={icon ? palette.mutedForeground : alpha(ink, 0.6)}
          size={16}
        />
      )}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  row: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  disabled: { opacity: 0.6 },
  icon: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  label: { flex: 1, fontSize: 15, lineHeight: 22, fontWeight: '500' },
})
