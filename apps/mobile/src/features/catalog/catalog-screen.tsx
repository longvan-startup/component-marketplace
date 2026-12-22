import type { CatalogComponent } from '@marketplace/shared'
import { useMemo } from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'

import {
  type CatalogFilterState,
  DEFAULT_CATALOG_FILTER,
  filterCatalogItems,
} from '../../data/catalog-filter'
import { useLocale } from '../../i18n/locale-context'
import { useTheme } from '../../theme/theme-context'
import { LAYOUT, RADII, SPACING } from '../../theme/tokens'
import { StateNotice } from '../../ui/primitives'
import { CatalogCard } from './catalog-card'
import { CatalogFiltersBar } from './catalog-filters-bar'

interface CatalogScreenProps {
  items: readonly CatalogComponent[]
  status: 'loading' | 'ready' | 'error'
  sourceMode: 'live' | 'demo'
  filter: CatalogFilterState
  onChangeFilter: (next: CatalogFilterState) => void
  onRetry: () => void
  onSelectComponent: (item: CatalogComponent) => void
}

export function CatalogScreen({
  items,
  status,
  sourceMode,
  filter,
  onChangeFilter,
  onRetry,
  onSelectComponent,
}: CatalogScreenProps) {
  const { palette } = useTheme()
  const { t } = useLocale()
  const filtered = useMemo(() => filterCatalogItems(items, filter), [filter, items])

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: palette.foreground }]}>{t('catalogTitle')}</Text>
        <Text style={[styles.countText, { color: palette.mutedForeground }]}>
          {filtered.length} {t('catalogCountSuffix')}
        </Text>
      </View>

      {sourceMode === 'demo' && status === 'ready' ? (
        <View
          style={[styles.banner, { backgroundColor: palette.muted, borderColor: palette.border }]}
        >
          <Text style={[styles.bannerText, { color: palette.mutedForeground }]}>
            {t('catalogOfflineBanner')}
          </Text>
        </View>
      ) : null}

      <CatalogFiltersBar filter={filter} onChangeFilter={onChangeFilter} />

      {status === 'loading' ? (
        <StateNotice kind="loading" title={t('catalogLoading')} />
      ) : status === 'error' ? (
        <StateNotice
          kind="error"
          title={t('catalogErrorTitle')}
          body={t('catalogErrorBody')}
          actionLabel={t('retry')}
          onAction={onRetry}
        />
      ) : filtered.length === 0 ? (
        <StateNotice
          kind="empty"
          title={t('catalogEmptyTitle')}
          body={t('catalogEmptyBody')}
          actionLabel={t('catalogResetFilters')}
          onAction={() => onChangeFilter(DEFAULT_CATALOG_FILTER)}
        />
      ) : (
        <View style={styles.list}>
          {filtered.map((item, idx) => (
            <CatalogCard
              key={item.id}
              item={item}
              index={idx}
              isLead={idx === 0 && filter.q.length === 0}
              onPress={() => onSelectComponent(item)}
            />
          ))}
        </View>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: LAYOUT.tabBarClearance,
    gap: SPACING.md,
  },
  headerRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  title: { fontSize: 24, fontWeight: '800', letterSpacing: -0.4 },
  countText: { fontSize: 12, fontWeight: '600' },
  banner: { borderRadius: RADII.control, borderWidth: 1, padding: SPACING.md },
  bannerText: { fontSize: 12, lineHeight: 18 },
  list: { gap: SPACING.md, marginTop: SPACING.xs },
})
