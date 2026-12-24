/** The small line of text under the mark on the launch screen. */
import { StyleSheet } from 'react-native'
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated'

import { lerp, quadOut, segment } from '../../effects/timeline'
import { useLocale } from '../../i18n/locale-context'
import { layoutCopy } from '../../i18n/shell/layout'
import { alpha } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { MONO } from '../typography/fonts'
import { Text } from '../typography/text'

export function SplashStatus({
  top,
  t,
  leaving,
}: {
  top: number
  t: SharedValue<number>
  leaving: SharedValue<number>
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = layoutCopy[locale]
  const status = useAnimatedStyle(() => {
    const p = quadOut(segment(t.value, 0.7, 0.32))
    return {
      opacity: p * (1 - leaving.value),
      transform: [{ translateY: 8 * (1 - p) }, { scale: lerp(1, 0.94, leaving.value) }],
    }
  })
  return (
    <Animated.View
      style={[
        styles.status,
        {
          top,
          backgroundColor: alpha(palette.surface, 0.9),
          borderColor: alpha(palette.border, 0.8),
        },
        status,
      ]}
    >
      <Text style={[styles.statusText, { color: palette.mutedForeground }]}>
        {m.splashStatus.toUpperCase()}
      </Text>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  status: {
    position: 'absolute',
    borderRadius: 6,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  statusText: {
    fontFamily: MONO,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '500',
    letterSpacing: 1.1,
  },
})
