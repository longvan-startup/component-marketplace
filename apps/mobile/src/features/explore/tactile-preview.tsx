import { useMemo, useRef, useState } from 'react'
import { PanResponder, Platform, StyleSheet, Text, Vibration, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'

import { useLocale } from '../../i18n/locale-context'
import { clampDialValue, TACTILE_SPRING } from '../../motion/springs'
import { useTheme } from '../../theme/theme-context'
import { LAYOUT, RADII, SPACING } from '../../theme/tokens'
import { ScalePressable } from '../../ui/primitives'

const DIAL_TICKS = Array.from({ length: 25 }, (_, i) => ({
  id: `dial-${i}`,
  isMajor: i % 5 === 0,
}))
const TRACK_STEP = 12

export function TactilePreview() {
  const { palette } = useTheme()
  const { t } = useLocale()
  const [dialValue, setDialValue] = useState(50)
  const startValueRef = useRef(50)
  const offsetX = useSharedValue(0)

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 3,
        onPanResponderGrant: () => {
          startValueRef.current = dialValue
        },
        onPanResponderMove: (_, gesture) => {
          const next = clampDialValue(startValueRef.current - gesture.dx / 3.2)
          if (next !== dialValue) {
            setDialValue(next)
            if (next % 10 === 0 && Platform.OS !== 'web') {
              Vibration.vibrate(5)
            }
          }
          offsetX.value = (50 - next) * 2.2
        },
        onPanResponderRelease: () => {
          offsetX.value = withSpring((50 - dialValue) * 2.2, TACTILE_SPRING)
        },
      }),
    [dialValue, offsetX],
  )

  const trackStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offsetX.value }],
  }))

  const handleReset = () => {
    setDialValue(50)
    offsetX.value = withSpring(0, TACTILE_SPRING)
  }

  return (
    <View style={[styles.stage, { backgroundColor: palette.stage, borderColor: palette.border }]}>
      <View style={styles.headerRow}>
        <View style={styles.titleBlock}>
          <Text style={[styles.heading, { color: palette.stageForeground }]}>
            {t('exploreTactileHeading')}
          </Text>
          <Text style={[styles.hint, { color: palette.stageMuted }]}>
            {t('exploreTactileHint')}
          </Text>
        </View>
        <ScalePressable
          onPress={handleReset}
          accessibilityRole="button"
          accessibilityLabel={t('exploreTactileReset')}
          style={[styles.resetBtn, { borderColor: '#3F3F46' }]}
        >
          <Text style={styles.resetText}>{t('exploreTactileReset')}</Text>
        </ScalePressable>
      </View>

      <View style={styles.readoutRow}>
        <Text style={styles.readoutValue}>{String(dialValue).padStart(2, '0')}</Text>
        <Text style={[styles.readoutUnit, { color: palette.primary }]}>mm</Text>
      </View>

      <View {...panResponder.panHandlers} style={styles.dialViewport}>
        <View style={[styles.needle, { backgroundColor: palette.primary }]} />
        <Animated.View style={[styles.tickTrack, trackStyle]}>
          {DIAL_TICKS.map((tick) => (
            <View key={tick.id} style={styles.tickSlot}>
              <View
                style={{
                  width: tick.isMajor ? 2 : 1.25,
                  height: tick.isMajor ? 28 : 14,
                  borderRadius: 1,
                  backgroundColor: tick.isMajor ? '#F4F4F5' : '#52525B',
                }}
              />
            </View>
          ))}
        </Animated.View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  stage: {
    borderRadius: RADII.card,
    borderWidth: 1,
    padding: SPACING.lg,
    gap: SPACING.md,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  titleBlock: {
    flex: 1,
    gap: 4,
  },
  heading: {
    fontSize: 15,
    fontWeight: '700',
  },
  hint: {
    fontSize: 12,
    lineHeight: 17,
  },
  resetBtn: {
    minHeight: LAYOUT.minTapTarget,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.control,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetText: {
    color: '#F4F4F5',
    fontSize: 12,
    fontWeight: '600',
  },
  readoutRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  readoutValue: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  readoutUnit: {
    fontSize: 14,
    fontWeight: '700',
  },
  dialViewport: {
    height: 54,
    borderRadius: RADII.control,
    backgroundColor: '#111114',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  needle: {
    position: 'absolute',
    width: 2.5,
    height: 44,
    borderRadius: 2,
    zIndex: 2,
  },
  tickTrack: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tickSlot: {
    width: TRACK_STEP,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
