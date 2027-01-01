/** Placeholders in the shape of the catalog page while its data loads. */
import { StyleSheet, View } from 'react-native'

import { useTheme } from '../../../theme/theme-context'
import { Skeleton } from '../../../ui/controls/skeleton'

const CARDS = ['a', 'b', 'c', 'd', 'e', 'f'] as const

export function CatalogSkeleton({ label }: { label: string }) {
  const { palette } = useTheme()
  return (
    <View accessible accessibilityLabel={label} accessibilityState={{ busy: true }}>
      <Skeleton style={styles.heading} />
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
  heading: { width: 176, height: 44 },
  cards: { marginTop: 28, gap: 24 },
  card: { overflow: 'hidden', borderRadius: 24, borderWidth: 1 },
  stage: { height: 340, borderRadius: 0 },
})
