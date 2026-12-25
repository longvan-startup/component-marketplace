/** Yearly/monthly pill above the plan cards. */
import { StyleSheet, View } from 'react-native'

import { useLocale } from '../../../../i18n/locale-context'
import { pricingCopy } from '../../../../i18n/pages/pricing'
import { alpha, EMERALD, WHITE } from '../../../../theme/scale'
import { SHADOW } from '../../../../theme/shadows'
import { useTheme } from '../../../../theme/theme-context'
import { ScalePressable } from '../../../../ui/primitives'
import { MONO } from '../../../../ui/typography/fonts'
import { Text } from '../../../../ui/typography/text'

export type BillingCycle = 'yearly' | 'monthly'

export function BillingSwitch({
  cycle,
  onChange,
}: {
  cycle: BillingCycle
  onChange: (cycle: BillingCycle) => void
}) {
  const { palette, resolved } = useTheme()
  const { locale } = useLocale()
  const m = pricingCopy[locale]
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={m.billingLabel}
      style={[styles.switch, { backgroundColor: palette.surface, borderColor: palette.border }]}
    >
      {(['yearly', 'monthly'] as const).map((id) => {
        const active = id === cycle
        return (
          <ScalePressable
            key={id}
            onPress={() => onChange(id)}
            hitSlop={6}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            style={[
              styles.option,
              active && [styles.active, { backgroundColor: palette.foreground }],
            ]}
          >
            <Text
              style={[
                styles.optionText,
                { color: active ? palette.background : palette.mutedForeground },
              ]}
            >
              {id === 'yearly' ? m.billingYearly : m.billingMonthly}
            </Text>
            {id === 'yearly' ? (
              <View
                style={[
                  styles.save,
                  { backgroundColor: active ? EMERALD[500] : alpha(EMERALD[500], 0.15) },
                ]}
              >
                <Text
                  style={[
                    styles.saveText,
                    { color: active ? WHITE : EMERALD[resolved === 'dark' ? 400 : 600] },
                  ]}
                >
                  {m.saveBadge}
                </Text>
              </View>
            ) : null}
          </ScalePressable>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  switch: {
    alignSelf: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
    borderRadius: 999,
    borderWidth: 1,
    padding: 4,
    boxShadow: SHADOW.xs,
  },
  option: {
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  active: { boxShadow: SHADOW.xs },
  optionText: { fontSize: 12, lineHeight: 16, fontWeight: '600' },
  save: { borderRadius: 999, paddingHorizontal: 6, paddingVertical: 2 },
  saveText: { fontFamily: MONO, fontSize: 10, lineHeight: 13.33, fontWeight: '700' },
})
