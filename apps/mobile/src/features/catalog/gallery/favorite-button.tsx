/** Round heart on a card. It pops when a component is saved. */
import { StyleSheet } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated'

import { backOut } from '../../../effects/timeline'
import { catalogCopy } from '../../../i18n/catalog/catalog'
import { useLocale } from '../../../i18n/locale-context'
import { alpha, ROSE, WHITE, ZINC } from '../../../theme/scale'
import { LuvaIcon } from '../../../ui/icons'
import { ScalePressable } from '../../../ui/primitives'

function settle(p: number): number {
  'worklet'
  return backOut(p, 2.6)
}

/** The save pop: a quick swell (or dip) and a springy return. */
export function useHeartPop() {
  const scale = useSharedValue(1)
  const reduced = useReducedMotion()
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }))
  const pop = (saving: boolean) => {
    if (reduced) return
    scale.value = withSequence(
      withTiming(saving ? 1.32 : 0.85, { duration: 140, easing: Easing.out(Easing.cubic) }),
      withTiming(1, { duration: 320, easing: settle }),
    )
  }
  return { style, pop }
}

export function FavoriteButton({
  name,
  saved,
  onToggle,
}: {
  name: string
  saved: boolean
  onToggle: () => void
}) {
  const { locale } = useLocale()
  const m = catalogCopy[locale]
  const heart = useHeartPop()
  return (
    <ScalePressable
      scaleTo={0.9}
      hitSlop={9}
      onPress={() => {
        onToggle()
        heart.pop(!saved)
      }}
      accessibilityRole="button"
      accessibilityState={{ selected: saved }}
      accessibilityLabel={saved ? m.unsave(name) : m.save(name)}
      style={[styles.button, saved && styles.saved]}
    >
      <Animated.View style={heart.style}>
        <LuvaIcon
          name={saved ? 'heart-filled' : 'heart'}
          color={saved ? WHITE : alpha(WHITE, 0.85)}
          size={14}
        />
      </Animated.View>
    </ScalePressable>
  )
}

const styles = StyleSheet.create({
  button: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: alpha(WHITE, 0.2),
    backgroundColor: alpha(ZINC[950], 0.8),
  },
  saved: {
    borderColor: alpha(ROSE[400], 0.7),
    backgroundColor: alpha(ROSE[500], 0.9),
    boxShadow: `0 4px 14px ${alpha(ROSE[500], 0.45)}`,
  },
})
