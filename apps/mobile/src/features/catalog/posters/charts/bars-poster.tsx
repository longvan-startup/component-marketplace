/** Stacked bars with their totals. */
import { StyleSheet, View } from 'react-native'
import chart from '../../../../data/web-copy/stacked-bars.json'
import { useLocale } from '../../../../i18n/locale-context'
import { alpha, WHITE, ZINC } from '../../../../theme/scale'
import { Text } from '../../../../ui/typography/text'
import { PulseBar } from '../poster-kit'

const TOTALS = chart.data.map((bar) => bar.values.reduce((a, b) => a + b, 0))

const SUM = TOTALS.reduce((a, b) => a + b, 0)

/** Dots as thousands marks in Vietnamese, commas in English. Hermes may lack Intl data. */
function grouped(value: number, mark: string): string {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, mark)
}

export function BarsPoster({ inset }: { inset: 'overlay' | 'flush' }) {
  const { locale } = useLocale()
  const pad = inset === 'flush' ? styles.barsFlush : styles.barsOverlay
  return (
    <View style={styles.barsRoom}>
      <View style={[styles.bars, pad]}>
        <View style={styles.barsHead}>
          <Text style={styles.sum}>{grouped(SUM, locale === 'vi' ? '.' : ',')}</Text>
          <View style={styles.keys}>
            {chart.series.map((entry) => (
              <View key={entry.label} style={[styles.key, { backgroundColor: entry.color }]} />
            ))}
          </View>
        </View>
        <View style={styles.plot}>
          {[25, 50, 75].map((tick) => (
            <View key={tick} style={[styles.grid, { bottom: `${tick}%` }]} />
          ))}
          {chart.data.map((bar, index) => (
            <PulseBar
              key={bar.label}
              index={index}
              style={[
                styles.column,
                { height: `${((TOTALS[index] ?? 0) / chart.ceiling) * 100}%` },
              ]}
            >
              {chart.series.map((entry, series) => (
                <View
                  key={entry.label}
                  style={{ backgroundColor: entry.color, flex: bar.values[series] ?? 0 }}
                />
              ))}
            </PulseBar>
          ))}
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  barsRoom: { flex: 1, backgroundColor: ZINC[950], padding: 8 },
  bars: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: alpha(WHITE, 0.1),
    backgroundColor: ZINC[900],
    paddingHorizontal: 16,
    overflow: 'hidden',
  },
  barsOverlay: { paddingTop: 56, paddingBottom: 80 },
  barsFlush: { paddingTop: 44, paddingBottom: 16 },
  barsHead: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  sum: { fontSize: 18, lineHeight: 20, fontWeight: '600', color: ZINC[100] },
  keys: { flexDirection: 'row', gap: 6 },
  key: { width: 6, height: 6, borderRadius: 2 },
  plot: {
    flex: 1,
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    borderBottomWidth: 1,
    borderBottomColor: alpha(WHITE, 0.2),
  },
  grid: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: alpha(WHITE, 0.05) },
  column: {
    flex: 1,
    flexDirection: 'column-reverse',
    gap: 2,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    overflow: 'hidden',
  },
})
