/** Pro price. It drops back in each time the billing cycle changes. */
import { useEffect } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated'

import { useLocale } from '../../../../i18n/locale-context'
import { pricingCopy } from '../../../../i18n/pages/pricing'
import { alpha, ROSE, WHITE, ZINC } from '../../../../theme/scale'
import { Text } from '../../../../ui/typography/text'
import type { BillingCycle } from './billing-switch'
import { priceStyles } from './price-styles'

export function ProPrice({ cycle }: { cycle: BillingCycle }) {
  const { locale } = useLocale()
  const m = pricingCopy[locale]
  const yearly = cycle === 'yearly'
  const reduced = useReducedMotion()
  const enter = useSharedValue(1)
  // biome-ignore lint/correctness/useExhaustiveDependencies: replays on every cycle change
  useEffect(() => {
    if (reduced) return
    enter.value = 0
    enter.value = withTiming(1, { duration: 280, easing: Easing.out(Easing.poly(4)) })
  }, [cycle, enter, reduced])
  const style = useAnimatedStyle(() => ({
    opacity: 0.35 + 0.65 * enter.value,
    transform: [{ translateY: 8 * (1 - enter.value) }],
  }))
  return (
    <Animated.View style={style}>
      <View style={priceStyles.row}>
        {yearly ? (
          <View>
            <Text style={styles.strike}>{m.proYearlyStrike}</Text>
            <View style={styles.line} />
          </View>
        ) : null}
        <Text style={[priceStyles.price, styles.white]}>
          {yearly ? m.proYearlyPrice : m.proMonthlyPrice}
        </Text>
        <Text style={[priceStyles.period, styles.soft]}>
          {yearly ? m.proYearlyPeriod : m.proMonthlyPeriod}
        </Text>
      </View>
      <Text style={[priceStyles.caption, styles.soft]}>
        {yearly ? m.proYearlyCaption : m.proMonthlyCaption}
      </Text>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  strike: {
    fontSize: 24,
    fontWeight: '500',
    lineHeight: 32,
    color: ZINC[400],
  },
  /* Android draws a strike in the text colour, the web's is rose */
  line: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 16,
    height: 2,
    backgroundColor: alpha(ROSE[400], 0.8),
  },
  white: { color: WHITE },
  soft: { color: ZINC[300] },
})
