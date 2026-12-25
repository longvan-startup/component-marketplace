/** A modal panel that rises out of a blur and sinks back before it closes. */
import { LinearGradient } from 'expo-linear-gradient'
import { type ReactNode, useCallback, useEffect } from 'react'
import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'

import { useBlurBehind } from '../../../shell/blur-behind'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { RADII } from '../../../theme/tokens'
import { LuvaIcon } from '../../../ui/icons'
import { ScalePressable } from '../../../ui/primitives'
import { Text } from '../../../ui/typography/text'

const SHADOW = 110
const OPEN = { duration: 600, easing: Easing.out(Easing.exp) }
const CLOSE = { duration: 280, easing: Easing.in(Easing.cubic) }

export function DialogFrame({
  title,
  closeLabel,
  onClosed,
  children,
}: {
  title: string
  closeLabel: string
  onClosed: () => void
  /** gets the function that sinks the panel, then closes it */
  children: (close: () => void) => ReactNode
}) {
  const { palette } = useTheme()
  const reduced = useReducedMotion()
  const { width } = useWindowDimensions()
  const shown = useSharedValue(0)
  useBlurBehind(4, shown)
  const leaving = useSharedValue(false)

  useEffect(() => {
    shown.value = withTiming(1, reduced ? { duration: 0 } : OPEN)
  }, [shown, reduced])
  const close = useCallback(() => {
    leaving.value = true
    shown.value = withTiming(0, reduced ? { duration: 0 } : CLOSE, () => scheduleOnRN(onClosed))
  }, [shown, leaving, reduced, onClosed])

  const scrim = useAnimatedStyle(() => ({ opacity: shown.value }))
  const panel = useAnimatedStyle(() => {
    const left = 1 - shown.value
    const out = leaving.value
    return {
      opacity: shown.value,
      filter: left > 0.01 ? [{ blur: (out ? 6 : 10) * left }] : [],
      transform: [
        { translateY: (out ? 18 : 28) * left },
        { scale: 1 - (out ? 0.04 : 0.06) * left },
      ],
    }
  })
  const clear = alpha(palette.primary, 0)
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent onRequestClose={close}>
      <GestureHandlerRootView style={styles.root}>
        <Animated.View
          style={[StyleSheet.absoluteFill, { backgroundColor: alpha(palette.stage, 0.7) }, scrim]}
        />
        <Pressable
          onPress={close}
          accessibilityElementsHidden
          importantForAccessibility="no"
          style={StyleSheet.absoluteFill}
        />
        <Animated.View
          pointerEvents="box-none"
          style={[styles.frame, { width: Math.min(440, width - 38) + SHADOW * 2 }, panel]}
        >
          <View
            style={[
              styles.panel,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
                boxShadow: `0 30px 80px -30px ${palette.primary}`,
              },
            ]}
          >
            <LinearGradient
              colors={[clear, alpha(palette.primary, 0.7), clear]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.line}
            />
            <View style={styles.head}>
              <Text
                accessibilityRole="header"
                style={[styles.title, { color: palette.foreground }]}
              >
                {title}
              </Text>
              <ScalePressable
                onPress={close}
                accessibilityRole="button"
                accessibilityLabel={closeLabel}
                style={styles.close}
              >
                <LuvaIcon name="close" color={palette.foreground} size={20} />
              </ScalePressable>
            </View>
            {children(close)}
          </View>
        </Animated.View>
      </GestureHandlerRootView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  /* room for the shadow, which the blur layer would cut off */
  frame: { padding: SHADOW },
  panel: { gap: 20, borderRadius: RADII.card, borderWidth: 1, padding: 20 },
  line: { position: 'absolute', top: 0, left: 32, right: 32, height: 1 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  title: { fontSize: 18, lineHeight: 28, fontWeight: '600' },
  close: { width: 40, height: 40, marginRight: -8, alignItems: 'center', justifyContent: 'center' },
})
