/** Free vs Pro table with hairline rows. */
import { StyleSheet, View } from 'react-native'

import { useLocale } from '../../../i18n/locale-context'
import { pricingCopy } from '../../../i18n/pages/pricing'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'
import { CheckDot } from './plans/plan-parts'

function Cell({ value }: { value: string | boolean }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = pricingCopy[locale]
  if (typeof value === 'string') {
    return <Text style={[styles.value, { color: palette.foreground }]}>{value}</Text>
  }
  return (
    <View accessible accessibilityLabel={value ? m.includedLabel : m.notIncludedLabel}>
      {value ? (
        <CheckDot onDark={false} />
      ) : (
        <Text style={[styles.none, { color: alpha(palette.mutedForeground, 0.6) }]}>–</Text>
      )}
    </View>
  )
}

export function Comparison() {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = pricingCopy[locale]
  return (
    <View>
      <View style={[styles.row, { borderBottomColor: palette.border }]}>
        <Text style={[styles.label, styles.head, { color: palette.mutedForeground }]}>
          {m.compareHeading}
        </Text>
        <View style={styles.cell}>
          <Text style={[styles.plan, { color: palette.foreground }]}>Free</Text>
        </View>
        <View style={styles.cell}>
          <Text style={[styles.plan, { color: palette.primary }]}>Pro</Text>
        </View>
      </View>
      {m.compareRows.map((row) => (
        <View
          key={row.label}
          style={[styles.row, styles.body, { borderBottomColor: alpha(palette.border, 0.7) }]}
        >
          <Text style={[styles.label, { color: alpha(palette.foreground, 0.9) }]}>{row.label}</Text>
          <View style={styles.cell}>
            <Cell value={row.free} />
          </View>
          <View style={styles.cell}>
            <Cell value={row.pro} />
          </View>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, paddingVertical: 16 },
  /* the web's cells keep one 24px line */
  body: { minHeight: 57 },
  label: { flex: 1, paddingRight: 16, fontSize: 14, lineHeight: 20 },
  head: { fontWeight: '500' },
  cell: { width: 96, alignItems: 'center' },
  plan: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  none: { fontSize: 14, lineHeight: 20 },
  value: { fontSize: 12, lineHeight: 16, fontWeight: '500', textAlign: 'center' },
})
