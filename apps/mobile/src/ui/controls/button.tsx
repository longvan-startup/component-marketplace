/** Pill button with the web's four styles and three sizes. */
import type { ReactNode } from 'react'
import { ActivityIndicator, type StyleProp, StyleSheet, type ViewStyle } from 'react-native'

import { useTheme } from '../../theme/theme-context'
import { ScalePressable } from '../primitives'
import { Text } from '../typography/text'

const SIZES = {
  sm: { height: 32, paddingHorizontal: 16, fontSize: 14 },
  md: { height: 40, paddingHorizontal: 20, fontSize: 14 },
  lg: { height: 48, paddingHorizontal: 24, fontSize: 16 },
} as const

interface ButtonProps {
  label: string
  onPress: () => void
  onPressIn?: () => void
  onPressOut?: () => void
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: keyof typeof SIZES
  disabled?: boolean
  loading?: boolean
  loadingLabel?: string
  icon?: (color: string) => ReactNode
  /** text colour instead of the variant's own */
  ink?: string
  accessibilityLabel?: string
  style?: StyleProp<ViewStyle>
}

export function Button(props: ButtonProps) {
  const { label, variant = 'primary', size = 'md', disabled = false, loading = false } = props
  const { palette } = useTheme()
  const box = SIZES[size]
  const look = {
    primary: { fill: palette.primary, ink: palette.primaryForeground, border: palette.primary },
    secondary: { fill: palette.muted, ink: palette.foreground, border: palette.border },
    ghost: { fill: 'transparent', ink: palette.foreground, border: 'transparent' },
    danger: { fill: palette.danger, ink: palette.dangerForeground, border: palette.danger },
  }[variant]
  const ink = props.ink ?? look.ink
  const off = disabled || loading
  return (
    <ScalePressable
      onPress={props.onPress}
      onPressIn={props.onPressIn}
      onPressOut={props.onPressOut}
      disabled={off}
      hitSlop={Math.max(0, (44 - box.height) / 2)}
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel}
      accessibilityState={{ disabled: off, busy: loading }}
      style={[
        styles.button,
        {
          height: box.height,
          paddingHorizontal: box.paddingHorizontal,
          backgroundColor: look.fill,
          borderColor: look.border,
        },
        props.style,
        off && styles.off,
      ]}
    >
      {loading ? <ActivityIndicator size="small" color={ink} /> : props.icon?.(ink)}
      <Text numberOfLines={1} style={[styles.label, { fontSize: box.fontSize, color: ink }]}>
        {loading ? (props.loadingLabel ?? label) : label}
      </Text>
    </ScalePressable>
  )
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  label: { fontWeight: '500' },
  off: { opacity: 0.6 },
})
