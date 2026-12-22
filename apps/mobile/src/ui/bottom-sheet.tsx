import { type ReactNode, useCallback, useEffect, useMemo } from 'react'
import {
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native'
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated'

import { clampSheetOffset, SHEET_SPRING, shouldDismissSheet } from '../motion/springs'
import { useTheme } from '../theme/theme-context'
import { LAYOUT, RADII, SPACING } from '../theme/tokens'
import { LuvaIcon } from './icons'

interface BottomSheetProps {
  visible: boolean
  title: string
  dragHint: string
  closeLabel: string
  onClose: () => void
  children: ReactNode
}

export function BottomSheet({
  visible,
  title,
  dragHint,
  closeLabel,
  onClose,
  children,
}: BottomSheetProps) {
  const { palette } = useTheme()
  const { height: screenHeight } = useWindowDimensions()
  const hiddenY = Math.max(520, screenHeight * 0.85)
  const translateY = useSharedValue(hiddenY)
  const scrimOpacity = useSharedValue(0)

  useEffect(() => {
    if (!visible) return
    translateY.value = hiddenY
    scrimOpacity.value = withTiming(1, { duration: 180 })
    translateY.value = withSpring(0, SHEET_SPRING)
  }, [hiddenY, scrimOpacity, translateY, visible])

  const dismissAnimated = useCallback(() => {
    scrimOpacity.value = withTiming(0, { duration: 160 })
    translateY.value = withTiming(hiddenY, { duration: 190 })
    setTimeout(onClose, 175)
  }, [hiddenY, onClose, scrimOpacity, translateY])

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dy) > 4,
        onPanResponderMove: (_, gesture) => {
          translateY.value = clampSheetOffset(gesture.dy)
        },
        onPanResponderRelease: (_, gesture) => {
          if (shouldDismissSheet(gesture.dy, gesture.vy)) {
            dismissAnimated()
            return
          }
          translateY.value = withSpring(0, SHEET_SPRING)
        },
        onPanResponderTerminate: () => {
          translateY.value = withSpring(0, SHEET_SPRING)
        },
      }),
    [dismissAnimated, translateY],
  )

  const scrimStyle = useAnimatedStyle(() => ({
    opacity: scrimOpacity.value * interpolate(translateY.value, [0, hiddenY], [1, 0.15], 'clamp'),
  }))
  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }))

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={dismissAnimated}
    >
      <View style={styles.root}>
        <Animated.View
          style={[StyleSheet.absoluteFill, { backgroundColor: palette.scrim }, scrimStyle]}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={dismissAnimated}
            accessibilityLabel={closeLabel}
            accessibilityRole="button"
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.sheet,
            {
              maxHeight: screenHeight * 0.88,
              backgroundColor: palette.surfaceElevated,
              borderColor: palette.border,
            },
            sheetStyle,
          ]}
        >
          <View {...panResponder.panHandlers} style={styles.handleRegion}>
            <View style={[styles.handleBar, { backgroundColor: palette.border }]} />
            <Text style={[styles.dragHint, { color: palette.mutedForeground }]}>{dragHint}</Text>
            <View style={styles.headerRow}>
              <Text numberOfLines={2} style={[styles.title, { color: palette.foreground }]}>
                {title}
              </Text>
              <Pressable
                onPress={dismissAnimated}
                accessibilityRole="button"
                accessibilityLabel={closeLabel}
                style={[styles.closeBtn, { backgroundColor: palette.muted }]}
              >
                <LuvaIcon name="close" color={palette.foreground} size={16} />
              </Pressable>
            </View>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  sheet: {
    width: '100%',
    maxWidth: LAYOUT.tabletMaxWidth,
    borderTopLeftRadius: RADII.sheet,
    borderTopRightRadius: RADII.sheet,
    borderWidth: 1,
    borderBottomWidth: 0,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
    elevation: 16,
  },
  handleRegion: {
    paddingTop: SPACING.sm,
    paddingHorizontal: SPACING.xl,
    paddingBottom: SPACING.md,
    alignItems: 'center',
  },
  handleBar: { width: 42, height: 4, borderRadius: 2, marginBottom: 6 },
  dragHint: { fontSize: 11, marginBottom: SPACING.sm },
  headerRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
  },
  title: { flex: 1, fontSize: 19, fontWeight: '700' },
  closeBtn: {
    width: LAYOUT.minTapTarget,
    height: LAYOUT.minTapTarget,
    borderRadius: RADII.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { paddingHorizontal: SPACING.xl, paddingBottom: 36, gap: SPACING.lg },
})
