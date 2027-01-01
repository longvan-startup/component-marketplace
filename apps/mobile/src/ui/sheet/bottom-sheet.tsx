/** A panel that slides up over the screen. Pull its handle down, tap beside it or go back to close. */
import { type ReactNode, useCallback, useEffect, useMemo } from 'react'
import { Modal, PanResponder, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { scheduleOnRN } from 'react-native-worklets'

import { quartOut } from '../../effects/timeline'
import { alpha, BLACK } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { LAYOUT, RADII } from '../../theme/tokens'
import { useKeyboardHeight } from '../use-keyboard-height'

const OPEN = { duration: 380, easing: quartOut }
const CLOSE = { duration: 220, easing: Easing.in(Easing.cubic) }
const PULL_PX = 90
const FLING = 0.7

/** Slides the sheet out, closes it, then runs `after`. */
export type CloseSheet = (after?: () => void) => void

export function BottomSheet({
  label,
  closeLabel,
  tall = false,
  onClose,
  children,
}: {
  /** read by screen readers */
  label: string
  closeLabel: string
  /** takes the height it may have, for typing */
  tall?: boolean
  onClose: () => void
  children: (close: CloseSheet) => ReactNode
}) {
  const { palette } = useTheme()
  const reduced = useReducedMotion()
  const insets = useSafeAreaInsets()
  const keyboard = useKeyboardHeight()
  const { height } = useWindowDimensions()
  const shown = useSharedValue(0)
  const pull = useSharedValue(0)
  const size = useSharedValue(height)

  useEffect(() => {
    shown.value = withTiming(1, reduced ? { duration: 0 } : OPEN)
  }, [shown, reduced])

  const close = useCallback<CloseSheet>(
    (after) => {
      const done = () => {
        onClose()
        after?.()
      }
      shown.value = withTiming(0, reduced ? { duration: 0 } : CLOSE, () => scheduleOnRN(done))
    },
    [shown, reduced, onClose],
  )

  const handle = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderMove: (_, { dy }) => {
          pull.value = Math.max(0, dy)
        },
        onPanResponderRelease: (_, { dy, vy }) => {
          if (dy > PULL_PX || vy > FLING) close()
          else pull.value = withTiming(0, { duration: 180 })
        },
        onPanResponderTerminate: () => {
          pull.value = withTiming(0, { duration: 180 })
        },
      }),
    [pull, close],
  )

  const scrim = useAnimatedStyle(() => ({ opacity: shown.value }))
  const slide = useAnimatedStyle(() => ({
    transform: [{ translateY: (1 - shown.value) * size.value + pull.value }],
  }))
  const room = height - insets.top - 24 - keyboard
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent onRequestClose={() => close()}>
      <View style={styles.root}>
        <Animated.View style={[StyleSheet.absoluteFill, scrim]}>
          <Pressable
            onPress={() => close()}
            accessibilityRole="button"
            accessibilityLabel={closeLabel}
            style={[StyleSheet.absoluteFill, { backgroundColor: palette.scrim }]}
          />
        </Animated.View>
        <Animated.View
          accessibilityViewIsModal
          accessibilityLabel={label}
          onLayout={(event) => {
            size.value = event.nativeEvent.layout.height
          }}
          style={[
            styles.panel,
            {
              maxHeight: room,
              marginBottom: keyboard,
              paddingBottom: keyboard > 0 ? 12 : insets.bottom + 12,
              backgroundColor: palette.surface,
              boxShadow: `0 -12px 40px -12px ${alpha(BLACK, 0.35)}`,
            },
            tall && { height: room },
            slide,
          ]}
        >
          <View {...handle.panHandlers} style={styles.handle}>
            <View style={[styles.grip, { backgroundColor: palette.border }]} />
          </View>
          {children(close)}
        </Animated.View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  panel: {
    width: '100%',
    maxWidth: LAYOUT.tabletMaxWidth,
    borderTopLeftRadius: RADII.sheet,
    borderTopRightRadius: RADII.sheet,
  },
  handle: { height: 28, alignItems: 'center', justifyContent: 'center' },
  grip: { width: 36, height: 4, borderRadius: 2 },
})
