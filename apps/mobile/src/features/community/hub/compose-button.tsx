/** The one filled button of the feed. It sits over the tab bar and sinks when the bar leaves. */
import { StyleSheet } from 'react-native'
import Animated, { useAnimatedStyle } from 'react-native-reanimated'

import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useChrome } from '../../../shell/chrome-context'
import { alpha, BLACK } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { LAYOUT } from '../../../theme/tokens'
import { ScalePressable } from '../../../ui/primitives'
import { HubIcon } from '../parts/hub-icon'

export function ComposeButton({ onPress }: { onPress: () => void }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const { tuck } = useChrome()
  const sink = useAnimatedStyle(() => ({
    transform: [{ translateY: tuck.value * LAYOUT.tabBarHeight }],
  }))
  return (
    <Animated.View style={[styles.place, sink]}>
      <ScalePressable
        onPress={onPress}
        scaleTo={0.92}
        accessibilityRole="button"
        accessibilityLabel={communityCopy[locale].newThread}
        style={[
          styles.button,
          {
            backgroundColor: palette.primary,
            boxShadow: `0 8px 20px -6px ${alpha(BLACK, 0.4)}`,
          },
        ]}
      >
        <HubIcon name="plus" color={palette.primaryForeground} size={24} />
      </ScalePressable>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  place: { position: 'absolute', right: 16, bottom: LAYOUT.tabBarClearance - 12 },
  button: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 28,
  },
})
