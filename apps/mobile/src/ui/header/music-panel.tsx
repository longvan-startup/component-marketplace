/** Volume panel under the music button. It drops in like the web's header menus. */
import { type ComponentProps, useEffect, useState } from 'react'
import { BackHandler, Pressable, StyleSheet } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'

import { useLocale } from '../../i18n/locale-context'
import { layoutCopy } from '../../i18n/shell/layout'
import { alpha, BLACK } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { RADII } from '../../theme/tokens'
import { MusicVolume } from './music-volume'

const OPEN = { duration: 200, easing: Easing.out(Easing.poly(4)) }
const CLOSE = { duration: 140, easing: Easing.in(Easing.cubic) }
/** The panel starts 10px under the button, which ends 14px above the bar's edge. */
const LIFT = 4

interface MusicPanelProps {
  open: boolean
  top: number
  right: number
  /** Keeps the panel attached to a header that slides away. */
  style: ComponentProps<typeof Animated.View>['style']
  onClose: () => void
}

export function MusicPanel({ open, top, right, style, onClose }: MusicPanelProps) {
  const { palette } = useTheme()
  const m = layoutCopy[useLocale().locale]
  const reduced = useReducedMotion()
  const [mounted, setMounted] = useState(open)
  const shown = useSharedValue(0)
  if (open && !mounted) setMounted(true)

  useEffect(() => {
    if (!mounted) return
    if (reduced) {
      shown.value = open ? 1 : 0
      if (!open) setMounted(false)
      return
    }
    shown.value = withTiming(open ? 1 : 0, open ? OPEN : CLOSE, (finished) => {
      if (finished && !open) scheduleOnRN(setMounted, false)
    })
  }, [open, mounted, reduced, shown])

  useEffect(() => {
    if (!open) return
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose()
      return true
    })
    return () => subscription.remove()
  }, [open, onClose])

  const drop = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ translateY: -6 * (1 - shown.value) }, { scale: 0.97 + 0.03 * shown.value }],
  }))
  if (!mounted) return null
  return (
    <Animated.View
      pointerEvents={open ? 'box-none' : 'none'}
      style={[StyleSheet.absoluteFill, styles.layer, { top: top - LIFT }, style]}
    >
      <Pressable
        onPressIn={onClose}
        accessibilityRole="button"
        accessibilityLabel={m.closeMenu}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View
        style={[
          styles.panel,
          {
            right,
            backgroundColor: palette.surface,
            borderColor: palette.border,
            boxShadow: `0 28px 64px -16px ${alpha(BLACK, 0.7)}, 0 0 0 1px ${alpha(palette.primary, 0.14)}`,
          },
          drop,
        ]}
      >
        <MusicVolume />
      </Animated.View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  layer: { zIndex: 48, elevation: 48, shadowColor: 'transparent' },
  panel: {
    position: 'absolute',
    top: 0,
    width: 224,
    borderRadius: RADII.card,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 6,
    transformOrigin: '100% 0%',
  },
})
