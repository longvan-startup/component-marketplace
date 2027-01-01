/** Page heading: title and count, the saved switch and the one button to every filter. */
import { StyleSheet, View } from 'react-native'
import Animated from 'react-native-reanimated'

import { catalogCopy } from '../../../i18n/catalog/catalog'
import { useLocale } from '../../../i18n/locale-context'
import { ROSE } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { IconButton } from '../../../ui/controls/icon-button'
import { LuvaIcon } from '../../../ui/icons'
import { type ActiveFilter, ActiveFilters } from '../../../ui/sheet/active-filters'
import { Text } from '../../../ui/typography/text'
import { useHeartPop } from './favorite-button'

export function CatalogHeader({
  total,
  filters,
  savedOnly,
  onToggleSaved,
  onOpenFilters,
}: {
  total: number
  filters: readonly ActiveFilter[]
  savedOnly: boolean
  onToggleSaved: () => void
  onOpenFilters: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = catalogCopy[locale]
  const heart = useHeartPop()
  return (
    <View>
      <View style={styles.row}>
        <Text accessibilityRole="header" style={[styles.title, { color: palette.foreground }]}>
          {m.title}
          <Text style={[styles.total, { color: palette.mutedForeground }]}> {total}</Text>
        </Text>
        <IconButton
          label={m.saved}
          selected={savedOnly}
          onPress={() => {
            onToggleSaved()
            heart.pop(!savedOnly)
          }}
        >
          <Animated.View style={heart.style}>
            <LuvaIcon
              name={savedOnly ? 'heart-filled' : 'heart'}
              color={savedOnly ? ROSE[500] : palette.foreground}
              size={20}
            />
          </Animated.View>
        </IconButton>
        <IconButton label={m.filters} dot={filters.length > 0} onPress={onOpenFilters}>
          <LuvaIcon name="filter" color={palette.foreground} size={22} />
        </IconButton>
      </View>
      <ActiveFilters filters={filters} clearLabel={m.clearFilter} />
    </View>
  )
}

const styles = StyleSheet.create({
  /* the icons are smaller than their touch area, this puts them on the page edge */
  row: { flexDirection: 'row', alignItems: 'center', marginRight: -11 },
  title: { flex: 1, fontSize: 30, lineHeight: 40, fontWeight: '700', letterSpacing: -0.75 },
  total: { fontSize: 18, lineHeight: 28, fontWeight: '400', letterSpacing: 0 },
})
