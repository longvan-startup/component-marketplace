/** Placeholders in the shape of the catalog page while its data loads. */
import { StyleSheet, View } from 'react-native'

import { useTheme } from '../../../theme/theme-context'
import { Skeleton } from '../../../ui/controls/skeleton'

const PILLS = [80, 112, 144, 80] as const
const CARDS = ['a', 'b', 'c', 'd', 'e', 'f'] as const

export function CatalogSkeleton({ label }: { label: string }) {
  const { palette } = useTheme()
  return (
    <View accessible accessibilityLabel={label} accessibilityState={{ busy: true }}>
      <View style={styles.header}>
        <View style={styles.title}>
          <Skeleton style={styles.heading} />
          <Skeleton style={styles.count} />
        </View>
        <Skeleton style={styles.lead} />
      </View>
      <View style={styles.docks}>
        <View style={styles.pills}>
          {PILLS.map((width, index) => (
            <Skeleton key={CARDS[index]} style={[styles.pill, { width }]} />
          ))}
        </View>
        <Skeleton style={styles.tier} />
      </View>
      <View style={styles.cards}>
        {CARDS.map((id) => (
          <View
            key={id}
            style={[styles.card, { borderColor: palette.border, backgroundColor: palette.surface }]}
          >
            <Skeleton style={styles.stage} />
          </View>
        ))}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  header: { gap: 10, paddingTop: 4 },
  title: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  heading: { width: 176, height: 36 },
  count: { width: 112, height: 20 },
  lead: { width: 288, maxWidth: '100%', height: 16 },
  docks: { marginTop: 28, gap: 12, alignItems: 'flex-start' },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: { height: 44, borderRadius: 12 },
  tier: { width: 192, height: 44, borderRadius: 16 },
  cards: { marginTop: 28, gap: 24 },
  card: { overflow: 'hidden', borderRadius: 24, borderWidth: 1 },
  stage: { height: 340, borderRadius: 0 },
})
