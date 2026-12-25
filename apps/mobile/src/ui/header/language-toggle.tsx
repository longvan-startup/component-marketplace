/** VI / EN pill whose thumb slides to the chosen language. */
import { useEffect } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated'

import type { Locale } from '../../i18n/dictionary'
import { useLocale } from '../../i18n/locale-context'
import { layoutCopy } from '../../i18n/shell/layout'
import { useAppearance } from '../../shell/appearance/appearance-context'
import { alpha, BLACK } from '../../theme/scale'
import { useTheme } from '../../theme/theme-context'
import { Text } from '../typography/text'

const LOCALES: readonly Locale[] = ['vi', 'en']
const SLOT = 36
const SLIDE_MS = 240
const OUT = Easing.out(Easing.quad)

export function LanguageToggle() {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const { switchLocale } = useAppearance()
  const x = useSharedValue(LOCALES.indexOf(locale) * SLOT)
  const stretch = useSharedValue(1)

  useEffect(() => {
    x.value = LOCALES.indexOf(locale) * SLOT
  }, [x, locale])

  const choose = (next: Locale) => {
    if (next === locale) return
    x.value = withTiming(LOCALES.indexOf(next) * SLOT, { duration: SLIDE_MS * 0.55, easing: OUT })
    stretch.value = withSequence(
      withTiming(1.12, { duration: SLIDE_MS * 0.55, easing: OUT }),
      withTiming(1, { duration: SLIDE_MS * 0.45, easing: Easing.out(Easing.back(2)) }),
    )
    switchLocale(next)
  }
  const thumb = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { scaleX: stretch.value }],
  }))
  return (
    <View
      accessibilityLabel={layoutCopy[locale].language}
      style={[styles.track, { backgroundColor: palette.muted }]}
    >
      <Animated.View style={[styles.thumb, { backgroundColor: palette.surface }, thumb]} />
      {LOCALES.map((code) => (
        <Pressable
          key={code}
          onPress={() => choose(code)}
          hitSlop={{ top: 8, bottom: 8 }}
          accessibilityRole="button"
          accessibilityState={{ selected: code === locale }}
          accessibilityLabel={code === 'vi' ? 'Tiếng Việt' : 'English'}
          style={styles.slot}
        >
          <Text
            style={[
              styles.code,
              { color: code === locale ? palette.foreground : palette.mutedForeground },
            ]}
          >
            {code.toUpperCase()}
          </Text>
        </Pressable>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  track: { height: 32, flexDirection: 'row', borderRadius: 999, padding: 2 },
  thumb: {
    position: 'absolute',
    left: 2,
    top: 2,
    width: SLOT,
    height: 28,
    borderRadius: 999,
    boxShadow: `0 1px 2px ${alpha(BLACK, 0.05)}`,
  },
  slot: { width: SLOT, height: 28, alignItems: 'center', justifyContent: 'center' },
  code: { fontSize: 12, lineHeight: 16, fontWeight: '600' },
})
